'use strict';
// Phone sessions WITHOUT a window: the employee's interactive Claude Code session (with Remote Control) runs in the background,
// like the office's jobs, instead of in a Terminal / console window that stays open on the desk.
//  - macOS / Linux: inside a hidden pseudo-terminal made by the system `script` command; what Claude shows is written to a
//    log, so a question it asks before starting (e.g. "do you trust this folder?") is shown in Rebel Company and answered from there.
//  - Windows: in a hidden console. Its screen cannot be read, so the folder question is asked by Rebel Company BEFORE starting.
//  - Everywhere: Claude's own debug log (filtered to Remote Control) says when the session is ready on the phone.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, execFile, execFileSync } = require('child_process');

const KEYS = { up: '\x1b[A', down: '\x1b[B', enter: '\r', esc: '\x1b', y: 'y', n: 'n', '1': '1', '2': '2', '3': '3' };

// terminal output -> plain text (cursor moves to the right become spaces, so words do not stick together)
function plain(raw) {
  return String(raw)
    .replace(/\x1b\[(\d*)C/g, (_, n) => ' '.repeat(Math.min(Number(n) || 1, 200)))
    .replace(/\x1b\[\d*G/g, ' ')   // recent Claude Code moves to a column instead of moving right: also a gap between words
    .replace(/\x1b\[\d*(;\d*)?[Hf]/g, '\n')
    .replace(/\x1b\[[0-9;?<>=]*[ -/]*[@-~]|\x1b[\]P_^][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b[()][0-9A-Za-z]|\x1b./g, '')
    .replace(/\r\n?/g, '\n');
}
// the question Claude is showing (if any): the last block that ends with "Enter to confirm" or a (y/n)
function question(text) {
  const t = text.slice(-6000);
  const end = Math.max(t.lastIndexOf('Enter to confirm'), t.search(/\(y\/n\)[^\n]*$/i));
  if (end < 0) return null;
  const lines = t.slice(Math.max(0, end - 1400), end + 40).split('\n')
    .map((l) => l.replace(/[─━│┃╭╮╰╯▐▛▜▝▘▗▖█▀▄]+/g, ' ').replace(/\s+/g, ' ').trim()).filter((l) => l.length > 1);
  const out = []; for (const l of lines) if (out[out.length - 1] !== l) out.push(l);
  return out.slice(-14).join('\n');
}

module.exports = function makeHidden({ dir }) {
  const live = new Map();   // key -> { pid, stdin, base }
  const stFile = (base) => `${base}.hidden.json`;
  const alive = (pid) => { if (!pid) return false; try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
  function load(key) {
    if (live.has(key)) return live.get(key);
    const base = path.join(dir, key);
    try { const j = JSON.parse(fs.readFileSync(stFile(base), 'utf8')); const r = { pid: j.pid, stdin: null, base }; live.set(key, r); return r; } catch { return null; }
  }
  function cleanup(base) { for (const ext of ['.hidden.json', '.pty.log', '.rc.log', '.exit.log']) { try { fs.unlinkSync(base + ext); } catch {} } }

  // starts the session. unix: `sh` is the bash launcher; win32: `js` is the Node launcher (both already set folder, env and arguments)
  function start(key, { sh, js, cwd, env }) {
    const base = path.join(dir, key);
    const old = load(key); if (old && alive(old.pid)) return { pid: old.pid, already: true };
    cleanup(base);
    let child;
    if (process.platform === 'win32') {
      // claude needs a REAL console (a detached Node process has none, and with no console claude exits at once and Windows flashes a window).
      // conhost.exe started hidden = a console nobody sees; conhost directly, so Windows Terminal does not take it over in a visible tab.
      const q = (x) => `'${String(x).replace(/'/g, "''")}'`, dq = (x) => q(`"${x}"`);
      const cmd = `$p = Start-Process -FilePath 'conhost.exe' -ArgumentList @(${dq(process.execPath)}, ${dq(js)}) -WorkingDirectory ${q(cwd)} -WindowStyle Hidden -PassThru; $p.Id`;
      const out = execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', cmd], { cwd, env, windowsHide: true, timeout: 30000 }).toString();
      const pid = parseInt(out.trim().split(/\s+/).pop(), 10);
      if (!pid) throw new Error('could not start the hidden console');
      const r = { pid, stdin: null, base };
      live.set(key, r);
      fs.writeFileSync(stFile(base), JSON.stringify({ pid, started: Date.now() }));
      return { pid, already: false };
    } else {
      const args = process.platform === 'darwin' ? ['-qF', `${base}.pty.log`, 'bash', sh] : ['-qfec', `bash '${sh.replace(/'/g, "'\\''")}'`, `${base}.pty.log`];
      child = spawn('script', args, { cwd, env: { ...env, TERM: 'xterm-256color' }, detached: true, stdio: ['pipe', 'ignore', 'ignore'] });
      child.stdin.on('error', () => {});
    }
    child.on('error', () => {});
    child.unref();
    const r = { pid: child.pid, stdin: child.stdin || null, base };
    live.set(key, r);
    fs.writeFileSync(stFile(base), JSON.stringify({ pid: child.pid, started: Date.now() }));
    return { pid: child.pid, already: false };
  }

  function status(key) {
    const r = load(key); if (!r) return { running: false };
    const up = alive(r.pid);
    let rc = ''; try { rc = fs.readFileSync(`${r.base}.rc.log`, 'utf8'); } catch {}
    const ready = /\[remote-bridge\] (Created session|v2 transport connected)/.test(rc);
    let screen = '', ask = null;
    if (process.platform !== 'win32') {
      try {
        const f = `${r.base}.pty.log`, size = fs.statSync(f).size;
        if (size > 512 * 1024 && ready) fs.truncateSync(f, 0);   // once ready the screen is not needed any more: the log does not grow forever
        else {
          const fd = fs.openSync(f, 'r'), n = Math.min(size, 24000), b = Buffer.alloc(n);
          fs.readSync(fd, b, 0, n, size - n); fs.closeSync(fd);
          const t = plain(b.toString('utf8'));
          screen = t.split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(-12).join('\n').slice(-1200);
          if (!ready) ask = question(t);
        }
      } catch {}
    }
    if (!up) { try { const x = fs.readFileSync(`${r.base}.exit.log`, 'utf8').trim(); if (x) screen = `${screen}\n${x}`.trim(); } catch {} live.delete(key); }   // why it closed (written by the Windows launcher)
    const login = up && !ready && /Not logged in|Run \/login|Invalid API key|Please run \/login/i.test(screen.slice(-400));
    return { running: up, ready: up && ready, ask: up ? ask : null, login, screen, can_keys: !!(r.stdin && !r.stdin.destroyed), screen_readable: process.platform !== 'win32' };
  }

  function keys(key, list) {
    const r = live.get(key); if (!r || !r.stdin || r.stdin.destroyed || !alive(r.pid)) return false;
    const seq = (Array.isArray(list) ? list : [list]).map((k) => KEYS[k]).filter(Boolean);
    seq.forEach((s, i) => setTimeout(() => { try { r.stdin.write(s); } catch {} }, i * 250));
    return seq.length > 0;
  }

  // types a line into the session (as if from the keyboard) and sends it: only when Claude is idle and not asking anything.
  // Used to wake a phone session when colleagues' messages arrive (the session then reads them through its hook).
  function typeLine(key, text) {
    const r = live.get(key); if (!r || !r.stdin || r.stdin.destroyed || !alive(r.pid)) return false;
    const st = status(key);
    if (!st.ready || st.ask) return false;
    const tail = (st.screen || '').split('\n').slice(-8).join('\n');
    if (/esc to interrupt|Do you want|Esc to cancel|❯\s*\d\.|\(y\/n\)/i.test(tail)) return false;   // working, or a question on screen: Enter would answer it
    try { r.stdin.write(String(text).replace(/[\r\n]+/g, ' ')); setTimeout(() => { try { r.stdin.write('\r'); } catch {} }, 400); return true; } catch { return false; }
  }

  function stop(key) {
    const r = load(key); if (!r) return false;
    const was = alive(r.pid);
    if (was) {
      if (process.platform === 'win32') execFile('taskkill', ['/PID', String(r.pid), '/T', '/F'], { windowsHide: true }, () => {});
      else { try { process.kill(-r.pid, 'SIGTERM'); } catch { try { process.kill(r.pid, 'SIGTERM'); } catch {} } }
    }
    live.delete(key);
    setTimeout(() => cleanup(r.base), 1500);
    return was;
  }

  // light housekeeping: logs of sessions that ended are removed, ready ones do not grow
  setInterval(() => {
    let names = []; try { names = fs.readdirSync(dir).filter((n) => n.endsWith('.hidden.json')); } catch {}
    for (const n of names) { const key = n.slice(0, -'.hidden.json'.length); const s = status(key); if (!s.running) { live.delete(key); cleanup(path.join(dir, key)); } }
  }, 120000).unref();

  return { start, status, keys, typeLine, stop, isAlive: (key) => { const r = load(key); return !!(r && alive(r.pid)); } };
};

// is this folder already trusted by Claude Code? (the folder or one of its parents accepted in ~/.claude.json)
const CFG = () => path.join(os.homedir(), '.claude.json');
const norm = (p) => { let s = path.resolve(p).replace(/\\/g, '/').replace(/\/+$/, ''); if (process.platform === 'win32') s = s.toLowerCase(); return s; };
module.exports.trusted = function trusted(folder) {
  let cfg; try { cfg = JSON.parse(fs.readFileSync(CFG(), 'utf8')); } catch { return true; }   // cannot tell: let Claude ask
  const ok = new Set(Object.entries(cfg.projects || {}).filter(([, v]) => v && v.hasTrustDialogAccepted).map(([k]) => norm(k)));
  let cur = norm(folder);
  for (;;) { if (ok.has(cur)) return true; const up = cur.replace(/\/[^/]*$/, ''); if (!up || up === cur) return false; cur = up; }
};
// an extra folder (--add-dir) counts as trusted only with its own entry: a trusted parent is not enough, Claude Code asks
// "Adding a new directory… do you trust it?" at every start (checked with Claude Code 2.1.326)
module.exports.trustedExact = function trustedExact(folder) {
  let cfg; try { cfg = JSON.parse(fs.readFileSync(CFG(), 'utf8')); } catch { return true; }
  const want = norm(folder);
  return Object.entries(cfg.projects || {}).some(([k, v]) => v && v.hasTrustDialogAccepted && norm(k) === want);
};
// the owner said yes in Rebel Company: the same answer Claude Code records when you accept its question in the terminal
module.exports.trust = function trust(folder, backupDir) {
  const f = CFG(); const raw = fs.readFileSync(f, 'utf8'); const cfg = JSON.parse(raw);
  try { const bk = path.join(backupDir, 'claude.json.bak'); if (!fs.existsSync(bk)) fs.writeFileSync(bk, raw, { mode: 0o600 }); } catch {}
  const key = process.platform === 'win32' ? path.resolve(folder).replace(/\\/g, '/') : path.resolve(folder);
  cfg.projects = cfg.projects || {}; cfg.projects[key] = { ...(cfg.projects[key] || {}), hasTrustDialogAccepted: true };
  const tmp = `${f}.rebel-${process.pid}.tmp`; fs.writeFileSync(tmp, JSON.stringify(cfg, null, 2), { mode: 0o600 }); fs.renameSync(tmp, f);
};
module.exports.plain = plain;
module.exports.question = question;
