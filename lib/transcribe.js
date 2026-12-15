'use strict';
// Audio attachments from the chat: Claude cannot listen to audio, so the file is turned into text on THIS computer
// (whisper.cpp, free and offline) and the employee receives the transcript next to the audio.
//  - engine: `whisper-cli` (macOS: brew install whisper.cpp) in the PATH or in data/whisper/; or the Python `whisper` command
//  - model: data/whisper/ggml-*.bin; if there is none, the "base" model (~150 MB) is downloaded once from Hugging Face
//  - ffmpeg (if present) converts any format (m4a from the iPhone, opus from WhatsApp...) to the WAV whisper wants
// Every transcription is a background job: start() returns at once, state() says how it is going.
const fs = require('fs');
const os = require('os');
const path = require('path');
const https = require('https');
const { execFile } = require('child_process');

const AUDIO = ['mp3', 'm4a', 'wav', 'ogg', 'opus', 'oga', 'webm', 'aac', 'flac', 'amr', 'caf'];
const MODEL_URL = 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin';
const isWin = process.platform === 'win32';

const run = (file, args, opts = {}) => new Promise((ok, ko) => execFile(file, args, { timeout: 30 * 60000, maxBuffer: 32e6, ...opts }, (err, out, errOut) => (err ? ko(Object.assign(err, { stderr: String(errOut || '') })) : ok(String(out)))));

// a command by name: the PATH, plus the usual Homebrew folders (an app started from the Dock has a short PATH), plus data/whisper
function which(names, extraDirs) {
  const dirs = [...extraDirs, ...String(process.env.PATH || '').split(path.delimiter), '/opt/homebrew/bin', '/usr/local/bin'].filter(Boolean);
  for (const d of dirs) for (const n of names) {
    for (const f of isWin ? [`${n}.exe`, n] : [n]) {
      const p = path.join(d, f);
      try { if (fs.statSync(p).isFile()) { if (!isWin) fs.accessSync(p, fs.constants.X_OK); return p; } } catch {}
    }
  }
  return '';
}

function download(url, dest, hops = 0) {   // follows redirects, only to Hugging Face hosts
  return new Promise((ok, ko) => {
    const u = new URL(url);
    if (u.protocol !== 'https:' || !/(^|\.)(huggingface\.co|hf\.co)$/.test(u.hostname)) return ko(new Error('download_host'));
    https.get(u, { headers: { 'user-agent': 'rebel-company' }, timeout: 60000 }, (res) => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && hops < 6) { res.resume(); return download(new URL(res.headers.location, u).href, dest, hops + 1).then(ok, ko); }
      if (res.statusCode !== 200) { res.resume(); return ko(new Error(`download_${res.statusCode}`)); }
      const part = `${dest}.part`, out = fs.createWriteStream(part);
      res.pipe(out);
      out.on('finish', () => out.close(() => { try { if (fs.statSync(part).size < 50e6) throw new Error('download_short'); fs.renameSync(part, dest); ok(dest); } catch (e) { try { fs.unlinkSync(part); } catch {} ko(e); } }));
      res.on('error', (e) => { out.destroy(); try { fs.unlinkSync(part); } catch {} ko(e); });
    }).on('error', ko).on('timeout', function () { this.destroy(new Error('timeout')); });
  });
}

module.exports = function makeTranscriber({ DATA }) {
  const WDIR = path.join(DATA, 'whisper');
  const jobs = new Map();   // audio path -> { state: 'running'|'done'|'error', step, text, error }
  let modelPromise = null;

  function engine() {
    const cpp = process.env.REBEL_WHISPER_BIN || which(['whisper-cli', 'whisper-cpp'], [WDIR]);
    if (cpp) return { kind: 'cpp', bin: cpp };
    const py = which(['whisper'], [WDIR]);
    if (py) return { kind: 'py', bin: py };
    return null;
  }
  function localModel() {
    if (process.env.REBEL_WHISPER_MODEL) return process.env.REBEL_WHISPER_MODEL;
    let names = []; try { names = fs.readdirSync(WDIR).filter((n) => /^ggml-.*\.bin$/.test(n)); } catch {}
    const rank = (n) => ['large', 'medium', 'small', 'base', 'tiny'].findIndex((k) => n.includes(k));   // the best one available
    names.sort((a, b) => (rank(a) < 0 ? 9 : rank(a)) - (rank(b) < 0 ? 9 : rank(b)));
    return names.length ? path.join(WDIR, names[0]) : '';
  }
  function model(job) {
    const m = localModel(); if (m) return Promise.resolve(m);
    if (!modelPromise) {
      job.step = 'model';
      fs.mkdirSync(WDIR, { recursive: true });
      modelPromise = download(MODEL_URL, path.join(WDIR, 'ggml-base.bin')).finally(() => { modelPromise = null; });
    }
    return modelPromise;
  }

  async function work(audio, job) {
    const eng = engine();
    if (!eng) throw Object.assign(new Error('no_engine'), { code: 'no_engine' });
    const ff = which(['ffmpeg'], [WDIR]);
    const txt = audio.replace(/\.[^.]+$/, '') + '.txt';
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rebel-audio-'));
    try {
      let input = audio;
      if (ff) {   // any format -> 16 kHz mono WAV
        job.step = 'convert';
        input = path.join(tmp, 'a.wav');
        await run(ff, ['-y', '-loglevel', 'error', '-i', audio, '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', input], { timeout: 10 * 60000 });
      } else if (eng.kind === 'cpp' && !/\.(wav|mp3|flac|ogg)$/i.test(audio)) throw Object.assign(new Error('needs_ffmpeg'), { code: 'needs_ffmpeg' });
      let text = '';
      if (eng.kind === 'cpp') {
        const m = await model(job);
        job.step = 'transcribe';
        const ofBase = path.join(tmp, 'out');
        const threads = String(Math.max(1, Math.min(8, os.cpus().length)));
        await run(eng.bin, ['-m', m, '-f', input, '-l', 'auto', '-t', threads, '-nt', '-otxt', '-of', ofBase]);
        text = fs.readFileSync(`${ofBase}.txt`, 'utf8');
      } else {
        job.step = 'transcribe';
        await run(eng.bin, [input, '--model', 'base', '--output_format', 'txt', '--output_dir', tmp, '--fp16', 'False']);
        const f = fs.readdirSync(tmp).find((n) => n.endsWith('.txt'));
        text = f ? fs.readFileSync(path.join(tmp, f), 'utf8') : '';
      }
      text = text.split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
      if (!text) throw Object.assign(new Error('empty'), { code: 'empty' });
      fs.writeFileSync(txt, `${text}\n`);
      return txt;
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  }

  function start(audio) {
    const job = { state: 'running', step: 'start', text: '', error: '' };
    jobs.set(audio, job);
    work(audio, job)
      .then((txt) => { job.state = 'done'; job.text = txt; })
      .catch((err) => { job.state = 'error'; job.error = err.code && /^[a-z_]+$/.test(err.code) ? err.code : String(err.message || err).slice(0, 300); });
    if (jobs.size > 200) jobs.delete(jobs.keys().next().value);
    return job;
  }
  const state = (audio) => jobs.get(audio) || null;
  const available = () => !!engine();

  return { start, state, available };
};
module.exports.AUDIO = AUDIO;
