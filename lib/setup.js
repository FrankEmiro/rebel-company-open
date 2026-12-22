'use strict';
// First-run guide: which AI (Claude Code, Codex, Antigravity, a model through OpenRouter, a model on this computer), then what is
// needed for it. For Claude: the official installer and `claude auth login`. For the others the page uses the
// OpenCode / OpenRouter / local model routes of server.js, and the guide saves the engine new employees start with. Owner only: the server checks the browser origin on every POST.
// Nothing personal leaves this module: of `claude auth status` only "signed in: yes/no" is kept.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, execFile } = require('child_process');

const INSTALL_SH = 'set -o pipefail; curl -fsSL https://claude.ai/install.sh | bash';
const INSTALL_PS = 'irm https://claude.ai/install.ps1 | iex';
const JOB_MS = 10 * 60e3;

module.exports = function makeSetup({ DATA, CLAUDE_BIN, fresh, _t, other }) {
  const FILE = path.join(DATA, 'setup.json');
  const read = () => { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return {}; } };
  const write = (v) => { try { fs.writeFileSync(FILE, JSON.stringify(v)); } catch {} };
  if (fresh) write({ pending: true });   // a new installation: show the guide until the owner finishes it

  let job = null;    // { kind: 'install' | 'login', running, child, log, url, error }
  let seen = null;   // last check of engine and sign-in (it starts a program: not at every page refresh)

  const sh = (args) => new Promise((ok) => execFile(CLAUDE_BIN, args, { timeout: 30000, cwd: DATA }, (err, out) => ok({ err, out: String(out || '') })));

  async function check() {
    const v = await sh(['--version']);
    if (v.err) return { engine: false, version: '', loggedIn: false };
    const a = await sh(['auth', 'status']);   // prints JSON and exits 1 when signed out
    let loggedIn = null;                      // null = this version cannot tell: do not nag
    try { loggedIn = !!JSON.parse(a.out).loggedIn; } catch {}
    return { engine: true, version: v.out.trim().split('\n')[0], loggedIn };
  }

  // '' = not asked yet (new installation): the guide asks first
  const choice = () => {
    const c = read(); if (c.choice) return c.choice;
    const m = other.model();
    return m ? (m.startsWith('local/') ? 'local' : 'openrouter') : c.pending ? '' : 'claude';
  };

  async function checkOther(c) {
    if (c === 'codex' || c === 'antigravity') {   // installed and signed in by the owner in their terminal: here we only look
      const a = await other.state(c);
      return { engine: !!a.installed, version: a.version || '', path: a.path || '', loggedIn: !!a.signed_in, ready: !!(a.installed && a.signed_in) };
    }
    const o = await other.state(c), m = other.model();
    if (c === 'opencode') return { ...o, model: '', ready: false };   // OpenCode chosen, the source of the models not yet
    const model = m && m.startsWith('local/') === (c === 'local') ? m : '';
    return { ...o, model, ready: o.oc && (c === 'local' ? !!o.localUrl : o.keySet) && !!model };
  }

  async function status(force) {
    const c = choice();
    if (force || !seen || seen.choice !== c || Date.now() - seen.t > (seen.ready ? 10 * 60e3 : 4000)) {
      let s = { ready: false };
      if (c === 'claude') { s = await check(); s.ready = s.engine && s.loggedIn !== false; }
      else if (c) s = await checkOther(c);
      seen = { ...s, choice: c, t: Date.now() };
    }
    const { t, ...s } = seen;
    return {
      ...s, fresh: !!read().pending, platform: process.platform,
      oldSystem: process.platform === 'darwin' && parseInt(os.release(), 10) < 22,   // the official installer wants macOS 13 or later
      job: job ? { kind: job.kind, running: job.running, url: job.url, error: job.error, log: job.log.slice(-600) } : null,
    };
  }

  function start(kind, cmd, args, env) {
    if (job && job.running) throw new Error(_t('Wait: an operation is already running.'));
    const j = job = { kind, running: true, log: '', url: '', error: '' };
    const child = j.child = spawn(cmd, args, { cwd: DATA, env: { ...process.env, ...env }, stdio: ['pipe', 'pipe', 'pipe'] });
    const take = (b) => {
      j.log = (j.log + String(b)).replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '').slice(-4000);
      if (kind === 'login') { const m = j.log.match(/https:\/\/\S+(?=\s)/); if (m) j.url = m[0]; }
    };
    child.stdout.on('data', take); child.stderr.on('data', take);
    child.stdin.on('error', () => {});
    const limit = setTimeout(() => child.kill(), JOB_MS);
    const end = (error) => {
      if (!j.running) return;
      clearTimeout(limit); j.running = false; j.error = error; seen = null;
    };
    child.on('error', (e) => end(e.message));
    child.on('close', (code) => end(code === 0 || j.cancelled ? '' : _t('It did not work. You can try again.')));
  }

  async function act(body) {
    const a = body && body.action;
    if (a === 'choose') {
      const c = String(body.choice || '');
      if (!['claude', 'codex', 'antigravity', 'opencode', 'openrouter', 'local'].includes(c)) throw new Error('unknown engine');
      write({ ...read(), choice: c }); seen = null;
      if (c === 'claude') other.setModel('', !!read().pending);
      else if (c === 'codex' || c === 'antigravity') other.setModel('', !!read().pending, c);
    } else if (a === 'model') {
      const model = String(body.model || '').trim();
      if (!/^[\w.:\/@-]{1,120}$/.test(model) || !['openrouter', 'local'].includes(choice()) || model.startsWith('local/') !== (choice() === 'local')) throw new Error(_t('Choose a model first.'));
      other.setModel(model, !!read().pending); seen = null;
    } else if (a === 'install') {
      if (process.platform === 'win32') start('install', 'powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', INSTALL_PS]);
      else start('install', '/bin/bash', ['-c', INSTALL_SH]);
    } else if (a === 'login') {
      start('login', CLAUDE_BIN, ['auth', 'login']);   // it opens the browser by itself
    } else if (a === 'code') {   // when the browser shows a code instead of closing the loop by itself
      const code = String(body.code || '').trim();
      if (!job || !job.running || job.kind !== 'login') throw new Error(_t('The sign-in is not waiting for a code: press “Sign in” again.'));
      if (!code || code.length > 2000 || /[\r\n]/.test(code)) throw new Error(_t('That does not look like the code.'));
      job.child.stdin.write(code + '\n');
    } else if (a === 'cancel') {
      if (job && job.running) { job.cancelled = true; job.child.kill(); }
    } else if (a === 'done') {
      write({ ...read(), pending: false });
    } else throw new Error('unknown action');
    return status();
  }

  return { status, act };
};
