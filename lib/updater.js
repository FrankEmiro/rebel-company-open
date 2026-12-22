'use strict';
// Self-update from GitHub releases. Public repository: no token needed; private: the owner's token.
//  - check():  asks GitHub for the latest release and compares it with the running version
//  - apply():  downloads that release, checks it, backs up the current code, replaces the code and restarts
//              (in a clone of the public repository, as install-server.sh makes on a server, it moves the clone to the release tag)
// Never touched: data/, node_modules/, dist/, packaging/, .git. The token is only ever sent to api.github.com
// (the download redirect to codeload.github.com is followed WITHOUT the token).
const fs = require('fs');
const os = require('os');
const path = require('path');
const https = require('https');
const { execFile, execFileSync, spawn } = require('child_process');

const KEEP = new Set(['data', 'node_modules', 'dist', 'packaging', '.git', '.gitignore']);   // never replaced
const UA = 'rebel-company-updater';
const PUBLIC_ORIGIN = /github\.com[/:]FrankEmiro\/rebel-company-open(\.git)?\/?$/i;

const parseV = (v) => String(v || '').trim().replace(/^v/i, '').split('-')[0].split('.').map((x) => parseInt(x, 10) || 0);
const newer = (a, b) => { const x = parseV(a), y = parseV(b); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };

function httpGet(url, headers, { maxBytes = 5e6, timeout = 20000 } = {}) {   // no automatic redirects: the caller decides what to follow
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'user-agent': UA, ...headers }, timeout }, (res) => {
      const chunks = []; let n = 0;
      res.on('data', (c) => { n += c.length; if (n > maxBytes) { req.destroy(new Error('too_big')); return; } chunks.push(c); });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
      res.on('error', reject);
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', reject);
  });
}
const run = (file, args, opts = {}) => new Promise((resolve, reject) => execFile(file, args, { timeout: 120000, ...opts }, (err, out, errOut) => (err ? reject(Object.assign(err, { stderr: String(errOut || '') })) : resolve(String(out) + String(errOut || '')))));

module.exports = function makeUpdater({ ROOT, DATA, repo, version, busy }) {
  const TOKEN_FILE = path.join(DATA, 'update-token');
  const CHANNEL_FILE = path.join(DATA, 'update-channel');   // "stable" (default: published releases) or "latest" (every version tagged on the repository)
  const getChannel = () => { try { return fs.readFileSync(CHANNEL_FILE, 'utf8').trim() === 'latest' ? 'latest' : 'stable'; } catch { return 'stable'; } };
  function setChannel(c) { fs.mkdirSync(DATA, { recursive: true }); fs.writeFileSync(CHANNEL_FILE, c === 'latest' ? 'latest' : 'stable'); }
  let state = { checked_at: null, latest: '', notes: '', url: '', tag: '', error: '' };
  let applying = false;

  async function token() {   // env > file in data/ > the GitHub CLI of this computer (if logged in)
    const e = (process.env.REBEL_GITHUB_TOKEN || process.env.GITHUB_TOKEN || '').trim();
    if (e) return { t: e, source: 'env' };
    try { const f = fs.readFileSync(TOKEN_FILE, 'utf8').trim(); if (f) return { t: f, source: 'file' }; } catch {}
    try { const g = (await run('gh', ['auth', 'token'], { timeout: 8000 })).trim(); if (/^[A-Za-z0-9_\-]{20,255}$/.test(g)) return { t: g, source: 'gh' }; } catch {}
    try {   // older GitHub CLI without "auth token": the status command prints it (to stdout or stderr, depending on the version)
      const o = await run('gh', ['auth', 'status', '-t'], { timeout: 8000 }).catch((e) => String(e.stderr || ''));
      const m = String(o).match(/Token:\s*([A-Za-z0-9_\-]{20,255})/); if (m) return { t: m[1], source: 'gh' };
    } catch {}
    return { t: '', source: '' };
  }
  function setToken(t) {
    t = String(t || '').trim();
    if (!t) { try { fs.unlinkSync(TOKEN_FILE); } catch {} return true; }
    if (!/^[A-Za-z0-9_\-]{20,255}$/.test(t)) return false;
    fs.mkdirSync(DATA, { recursive: true });
    fs.writeFileSync(TOKEN_FILE, t, { mode: 0o600 });
    try { fs.chmodSync(TOKEN_FILE, 0o600); } catch {}
    return true;
  }
  const api = async (p, tk) => httpGet(`https://api.github.com${p}`, { ...(tk ? { authorization: `Bearer ${tk}` } : {}), accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28' });   // no token: works once the repository is public

  async function check() {
    const { t, source } = await token();
    const base = { checked_at: new Date().toISOString(), token: source };
    try {
      if (getChannel() === 'latest') {   // the newest version tagged on the repository, with or without a release
        const r = await api(`/repos/${repo}/tags?per_page=50`, t);
        if (!t && [401, 403, 404].includes(r.status)) { state = { ...state, ...base, error: 'no_token' }; return state; }
        if (r.status === 401 || r.status === 403) { state = { ...state, ...base, error: r.status === 401 ? 'bad_token' : 'forbidden' }; return state; }
        if (r.status !== 200) { state = { ...state, ...base, error: `http_${r.status}` }; return state; }
        const tags = JSON.parse(r.body.toString('utf8')).map((x) => String(x.name || '')).filter((n) => /^v?\d+\.\d+\.\d+$/.test(n));
        let best = ''; for (const n of tags) if (!best || newer(n, best)) best = n;
        if (!best) { state = { ...state, ...base, latest: '', error: 'no_release' }; return state; }
        let notes = '';
        try {   // the notes of that version, taken from CHANGELOG.md at that tag
          const c = await httpGet(`https://api.github.com/repos/${repo}/contents/CHANGELOG.md?ref=${encodeURIComponent(best)}`, { ...(t ? { authorization: `Bearer ${t}` } : {}), accept: 'application/vnd.github.raw+json' }, { maxBytes: 3e6 });
          if (c.status === 200) { const txt = c.body.toString('utf8'), v = best.replace(/^v/i, ''); const i = txt.search(new RegExp(`^##\\s*\\[?v?${v.replace(/\./g, '\\.')}\\b`, 'm')); if (i >= 0) { const rest = txt.slice(i); const k = rest.slice(3).search(/^##\s/m); notes = (k >= 0 ? rest.slice(0, k + 3) : rest).slice(0, 4000); } }
        } catch {}
        state = { checked_at: base.checked_at, token: source, tag: best, latest: best.replace(/^v/i, ''), notes, url: `https://github.com/${repo}/releases/tag/${best}`, error: '' };
        return state;
      }
      const r = await api(`/repos/${repo}/releases/latest`, t);
      if (!t && (r.status === 404 || r.status === 403 || r.status === 401)) { state = { ...state, ...base, error: 'no_token' }; return state; }   // private repository (or GitHub's limit without a token): a token is needed
      if (r.status === 404) { state = { ...state, ...base, latest: '', error: 'no_release' }; return state; }
      if (r.status === 401 || r.status === 403) { state = { ...state, ...base, error: r.status === 401 ? 'bad_token' : 'forbidden' }; return state; }
      if (r.status !== 200) { state = { ...state, ...base, error: `http_${r.status}` }; return state; }
      const j = JSON.parse(r.body.toString('utf8'));
      state = { checked_at: base.checked_at, token: source, tag: String(j.tag_name || ''), latest: String(j.tag_name || '').replace(/^v/i, ''), notes: String(j.body || '').slice(0, 4000), url: String(j.html_url || ''), error: '' };
    } catch (err) { state = { ...state, ...base, error: err.message === 'timeout' ? 'timeout' : 'offline' }; }
    return state;
  }

  const gitArgs = (args) => ['-c', 'core.fileMode=false', '-C', ROOT, ...args];   // fileMode off: a "chmod +x" on the start scripts is not an edit
  const git = (args) => run('git', gitArgs(args));
  const gitSync = (args) => execFileSync('git', gitArgs(args), { encoding: 'utf8', timeout: 8000, stdio: ['ignore', 'pipe', 'ignore'] }).trim();

  // A git folder is a development copy, never touched, unless it is an untouched clone of the public repository on main
  function gitBlock() {
    try {
      if (!PUBLIC_ORIGIN.test(gitSync(['config', '--get', 'remote.origin.url'])) || gitSync(['rev-parse', '--abbrev-ref', 'HEAD']) !== 'main') return 'git';
      return gitSync(['status', '--porcelain', '--untracked-files=no']) ? 'git_edited' : '';
    } catch { return 'git'; }
  }

  function status() {
    let reason = '';
    try { fs.accessSync(ROOT, fs.constants.W_OK); } catch { reason = 'readonly'; }
    if (fs.existsSync(path.join(ROOT, '.git'))) reason = gitBlock() || reason;
    return { current: version, channel: getChannel(), ...state, newer: !!state.latest && newer(state.latest, version), can_apply: !reason, apply_blocked: reason, busy: busy(), applying };
  }

  function backup() {   // the current code (data/ is not touched); the last 3 backups are kept
    const bdir = path.join(DATA, 'backups'); fs.mkdirSync(bdir, { recursive: true });
    const bk = path.join(bdir, `before-${version}-${Date.now()}`); fs.mkdirSync(bk);
    for (const n of fs.readdirSync(ROOT)) if (!KEEP.has(n)) fs.cpSync(path.join(ROOT, n), path.join(bk, n), { recursive: true });
    for (const old of fs.readdirSync(bdir).filter((x) => x.startsWith('before-')).sort().slice(0, -3)) fs.rmSync(path.join(bdir, old), { recursive: true, force: true });
    return bk;
  }

  async function applyGit(st) {   // clone of the public repository: fast-forward to the release tag, so it stays a clean clone
    const bk = backup();
    const before = (await git(['rev-parse', 'HEAD'])).trim();
    await git(['fetch', '-q', 'origin', `+refs/tags/${state.tag}:refs/tags/${state.tag}`]);
    await git(['merge', '--ff-only', '-q', `refs/tags/${state.tag}`]);
    try {
      if (String(JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version) !== st.latest) throw new Error('bad_archive');
      await run(process.execPath, ['--check', path.join(ROOT, 'server.js')]);
    } catch (err) { await git(['reset', '-q', '--keep', before]); throw err; }
    return { from: version, to: st.latest, backup: bk };
  }

  async function apply() {
    if (applying) throw new Error('already');
    const st = status();
    if (!st.newer) throw new Error('not_newer');
    if (!st.can_apply) throw new Error(st.apply_blocked);
    if (st.busy) throw new Error('busy');
    if (fs.existsSync(path.join(ROOT, '.git'))) {
      applying = true;
      try { return await applyGit(st); } catch (err) { applying = false; throw err; }
    }
    const { t } = await token();   // optional: a public repository downloads without it
    applying = true;
    let tmp = '';
    try {
      // 1) download the release tarball (the token goes to the API only; the redirect target gets no token)
      const first = await api(`/repos/${repo}/tarball/${state.tag}`, t);
      if (![301, 302, 307].includes(first.status) || !first.headers.location) throw new Error(`download_${first.status}`);
      const loc = new URL(first.headers.location);
      if (loc.protocol !== 'https:' || !/(^|\.)githubusercontent\.com$|(^|\.)github\.com$/.test(loc.hostname)) throw new Error('download_host');
      const dl = await httpGet(loc.href, {}, { maxBytes: 60e6, timeout: 120000 });
      if (dl.status !== 200) throw new Error(`download_${dl.status}`);
      tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rebel-update-'));
      const tgz = path.join(tmp, 'r.tgz'); fs.writeFileSync(tgz, dl.body);
      // 2) extract and check
      const ex = path.join(tmp, 'x'); fs.mkdirSync(ex);
      // relative paths + cwd: GNU tar (Git Bash on Windows) reads "C:\..." as a remote host ("host:file") and fails
      await run('tar', ['-xzf', 'r.tgz', '-C', 'x'], { cwd: tmp });
      const dirs = fs.readdirSync(ex); if (dirs.length !== 1) throw new Error('bad_archive');
      const src = path.join(ex, dirs[0]);
      const pkg = JSON.parse(fs.readFileSync(path.join(src, 'package.json'), 'utf8'));
      if (!fs.existsSync(path.join(src, 'server.js')) || String(pkg.version) !== st.latest) throw new Error('bad_archive');
      await run(process.execPath, ['--check', path.join(src, 'server.js')]);   // a broken release is never installed
      // 3) back up the current code
      const bk = backup();
      // 4) replace: every item of the release swaps the old one (folders whole); files the release does not have are left alone
      const fresh = new Set(fs.readdirSync(src).filter((n) => !KEEP.has(n)));
      for (const n of fresh) { fs.rmSync(path.join(ROOT, n), { recursive: true, force: true }); fs.cpSync(path.join(src, n), path.join(ROOT, n), { recursive: true }); }
      fs.rmSync(tmp, { recursive: true, force: true });
      return { from: version, to: st.latest, backup: bk };
    } catch (err) { applying = false; if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); throw err; }
  }

  function restart() {
    // started by avvia.bat / avvia.sh: they run the server in a loop and start it again when it exits with code 75 (same window, nothing to click)
    if (process.env.REBEL_SUPERVISED === '1') { setTimeout(() => process.exit(75), 400); return; }
    // otherwise (macOS app, manual start): a detached helper waits for this process to free the port, then starts the server again with the same arguments, folder and environment
    const args = [...process.execArgv, ...process.argv.slice(1)];
    // it waits until the old process has really gone (and so the port is free): a fixed delay was sometimes too short,
    // the new server found the port still taken, stopped, and the app stayed off
    const code = "const old=Number(process.env.RC_OLD),t0=Date.now();const gone=()=>{try{process.kill(old,0);return false;}catch(e){return e.code!=='EPERM';}};"
      + "const go=()=>{const c=require('child_process').spawn(process.execPath,JSON.parse(process.env.RC_ARGS),{cwd:process.env.RC_CWD,detached:true,stdio:['ignore',1,2]});c.unref();};"
      + "const wait=()=>{if(gone()||Date.now()-t0>30000)return setTimeout(go,700);setTimeout(wait,250);};setTimeout(wait,500);";
    const h = spawn(process.execPath, ['-e', code], { detached: true, stdio: ['ignore', 1, 2], env: { ...process.env, RC_ARGS: JSON.stringify(args), RC_CWD: ROOT, RC_OLD: String(process.pid) } });
    h.unref();
    setTimeout(() => process.exit(0), 400);
  }

  return { check, status, apply, restart, setToken, token, newer, setChannel, getChannel };
};
