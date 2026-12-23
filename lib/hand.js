// The hand in Vision: the reader (Google MediaPipe Hand Landmarker, Apache-2.0) is not part of the package.
// It is downloaded once, only when someone turns the hand on, checked byte by byte (SHA-256) and then works offline.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const PKG = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/';
const FILES = {
  'vision_bundle.mjs': [PKG + 'vision_bundle.mjs', 137735, 'QPQSPfzXXPpYrdBGkZzG9S/eZvAJ/1gpl8CbpUxronw=', 'text/javascript; charset=utf-8'],
  'vision_wasm_internal.js': [PKG + 'wasm/vision_wasm_internal.js', 204284, 'SpfiUgulBsaA7Na6as+xRoiK+g4nRtV/IFNSvG67gus=', 'text/javascript; charset=utf-8'],
  'vision_wasm_internal.wasm': [PKG + 'wasm/vision_wasm_internal.wasm', 9574032, '8A7Ecx+qI7PnFNAOiNTRDi31wKQn06K0rm41Jv3RTvc=', 'application/wasm'],
  'hand_landmarker.task': ['https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task', 7819105, '+8KjAIDDxVcJO13fwzRpgTLrNBBEzO4yLM+LzzYHzeE=', 'application/octet-stream'],
};
const TOTAL = Object.values(FILES).reduce((a, f) => a + f[1], 0);

module.exports = ({ DATA, t }) => {
  const DIR = path.join(DATA, 'hand'); let job = null, got = 0;
  const has = (n) => { try { return fs.statSync(path.join(DIR, n)).size === FILES[n][1]; } catch { return false; } };
  async function one(n) {
    const [url, size, sum] = FILES[n]; if (has(n)) { got += size; return; }
    const r = await fetch(url, { signal: AbortSignal.timeout(10 * 60e3) }); if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const parts = []; let k = 0; for await (const c of r.body) { k += c.length; got += c.length; if (k > size) throw new Error(t('the downloaded file is not the expected one')); parts.push(c); }
    const b = Buffer.concat(parts); if (b.length !== size || crypto.createHash('sha256').update(b).digest('base64') !== sum) throw new Error(t('the downloaded file is not the expected one'));
    const tmp = path.join(DIR, `${n}.${process.pid}.part`); fs.writeFileSync(tmp, b); fs.renameSync(tmp, path.join(DIR, n));
  }
  return {
    status: () => ({ ready: Object.keys(FILES).every(has), mb: Math.round(TOTAL / 1e6), done: job ? Math.min(99, Math.floor(got / TOTAL * 100)) : 0 }),
    install() {
      if (!job) { got = 0; job = (async () => { fs.mkdirSync(DIR, { recursive: true }); for (const n of Object.keys(FILES)) await one(n); })().finally(() => { job = null; }); }
      return job;
    },
    serve(name, res) {   // a closed list of names: nothing else in the folder can be read
      if (!Object.hasOwn(FILES, name) || !has(name)) return false;
      res.writeHead(200, { 'content-type': FILES[name][3], 'content-length': FILES[name][1], 'cache-control': 'private, max-age=86400', 'x-content-type-options': 'nosniff' });
      fs.createReadStream(path.join(DIR, name)).on('error', () => res.destroy()).pipe(res); return true;
    },
  };
};
