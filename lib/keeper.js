// The Keeper: simple checks on the computer and on the offices, done by the app itself (no AI, no tokens).
// It only advises; the few actions it offers are started by the owner, one at a time, and it never deletes anything.
// The folders of a scattered project are put together by lib/tidy.js, after the owner has seen the plan.
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFile } = require('child_process');

const GB = 1024 ** 3;
const DISK_LOW = 10 * GB;          // below this free space (or below 5% of the disk) it says so
const PROC_AGE = Number(process.env.OFFICE_KEEPER_AGE || 3600);   // a program listening for more than an hour from a working folder looks forgotten
const SCAN_MS = 15000;             // time budget for measuring the folders
const SHOW_MIN = 100 * 1024 ** 2;  // folders smaller than this are not worth listing

module.exports = function keeper({ DATA, ROOT, offices, setRoot, busy, t }) {
  const tidy = require('./tidy')({ DATA, ROOT, offices, setRoot, busy, t });
  const FILE = path.join(DATA, 'keeper.json');
  const hidden = () => { try { const h = JSON.parse(fs.readFileSync(FILE, 'utf8')).hidden; return Array.isArray(h) ? h : []; } catch { return []; } };
  const save = (list) => fs.writeFileSync(FILE, JSON.stringify({ hidden: list.slice(-500) }, null, 2));
  const data = () => [...offices.values()].map((o) => o.keeper());

  const run = (cmd, args) => new Promise((done) => execFile(cmd, args, { timeout: 8000, maxBuffer: 4 * 1024 * 1024 }, (err, out) => done(String(out || ''))));
  const inside = (dir, root) => dir === root || dir.startsWith(root.endsWith(path.sep) ? root : root + path.sep);
  const real = (p) => { try { return fs.realpathSync(p); } catch { return ''; } };

  // the working folders of every office; the whole home or disk is never one of them
  function roots() {
    const home = real(os.homedir());
    const all = [...new Set(data().flatMap((o) => o.folders).map(real))].filter((d) => d && d !== home && d !== path.parse(d).root && !inside(home, d));
    return all.filter((d) => !all.some((o) => o !== d && inside(d, o)));
  }

  function disk() {
    if (!fs.statfsSync) return null;
    try {
      const s = fs.statfsSync(DATA), free = s.bavail * s.bsize, total = s.blocks * s.bsize;
      return free < DISK_LOW || free < total * 0.05 ? { id: 'disk', kind: 'disk', free, total } : null;
    } catch { return null; }
  }

  // ---- programs left running (macOS and Linux: Windows does not tell the folder of a process) ----
  const mask = (cmd) => cmd.replace(/((?:key|token|secret|passw(?:or)?d|pwd)[\w-]*[=\s]+)\S+/gi, '$1***')
    .replace(/\b(?:sk|pk|rk|ghp|gho|github_pat|xox[a-z])[-_][A-Za-z0-9_-]{8,}/g, '***')
    .replace(/(\/\/[^/\s:@]+:)[^@\s]+@/g, '$1***@');
  const seconds = (etime) => { const [d, rest] = etime.includes('-') ? etime.split('-') : [0, etime]; return Number(d) * 86400 + rest.split(':').reduce((a, x) => a * 60 + Number(x), 0); };
  async function processes() {
    if (process.platform === 'win32') return [];
    const ports = new Map();
    let pid = 0;
    for (const line of (await run('lsof', ['-nP', '-iTCP', '-sTCP:LISTEN', '-Fpn'])).split('\n')) {
      if (line[0] === 'p') pid = Number(line.slice(1));
      else if (line[0] === 'n' && pid) { const port = Number(line.slice(line.lastIndexOf(':') + 1)); if (port) (ports.get(pid) || ports.set(pid, new Set()).get(pid)).add(port); }
    }
    ports.delete(process.pid); ports.delete(process.ppid);
    if (!ports.size) return [];
    const list = [...ports.keys()].join(',');
    const cwds = new Map();
    let p = 0;
    for (const line of (await run('lsof', ['-a', '-p', list, '-d', 'cwd', '-Fpn'])).split('\n')) {
      if (line[0] === 'p') p = Number(line.slice(1));
      else if (line[0] === 'n') cwds.set(p, line.slice(1));
    }
    const work = roots(), own = real(ROOT), out = [];
    for (const line of (await run('ps', ['-o', 'pid=,uid=,etime=,command=', '-p', list])).split('\n')) {
      const m = line.match(/^\s*(\d+)\s+(\d+)\s+(\S+)\s+(.+)$/);
      if (!m) continue;
      const [, id, uid, etime, command] = m, cwd = cwds.get(Number(id)) || '';
      if (Number(uid) !== process.getuid() || seconds(etime) < PROC_AGE || !cwd || cwd === own) continue;
      if (/\b(claude|opencode)\b/i.test(command.split(' ')[0]) || /^\/(Applications|System)\//.test(command) || !work.some((r) => inside(cwd, r))) continue;
      const key = crypto.createHash('sha1').update(`${cwd}|${command}`).digest('hex').slice(0, 12);
      out.push({ id: `proc:${key}`, pid: Number(id), command: mask(command).slice(0, 160), folder: cwd, hours: Math.floor(seconds(etime) / 3600), ports: [...ports.get(Number(id))].slice(0, 4) });
    }
    return out;
  }

  async function list() {
    const hide = new Set(hidden()), tips = [];
    const d = disk(); if (d) tips.push(d);
    for (const f of tidy.families()) tips.push({ id: f.id, kind: 'folders', name: f.name, folders: f.folders });
    const of = tidy.officeFolders(); if (of.length) tips.push({ id: 'office-folders', kind: 'officefolders', items: of });
    const offs = data();
    const stuck = offs.flatMap((o) => o.stuck.map((s) => ({ ...s, office: o.id, officeName: o.name, company: o.company })));
    if (stuck.length) tips.push({ id: 'tasks', kind: 'tasks', items: stuck });
    const procs = (await processes()).filter((x) => !hide.has(x.id));
    if (procs.length) tips.push({ id: 'processes', kind: 'processes', items: procs });
    const chats = offs.flatMap((o) => o.chats.map((c) => ({ ...c, id: `chat:${o.id}:${c.emp}`, office: o.id, officeName: o.name }))).filter((c) => !hide.has(c.id));
    if (chats.length) tips.push({ id: 'chats', kind: 'chats', items: chats });
    return { tips: tips.filter((x) => !hide.has(x.id)), moves: tidy.moves(), hidden: hide.size, windows: process.platform === 'win32' };
  }

  // ---- what takes the space in the working folders (read only) ----
  let scanned = new Set();
  async function sizes() {
    const until = Date.now() + SCAN_MS;
    let partial = false;
    const used = (st) => (st.blocks !== undefined && process.platform !== 'win32' ? st.blocks * 512 : st.size);
    async function measure(p) {
      let total = 0;
      const todo = [p];
      while (todo.length) {
        if (Date.now() > until) { partial = true; break; }
        const cur = todo.pop();
        let st; try { st = await fs.promises.lstat(cur); } catch { continue; }
        total += used(st);
        if (!st.isDirectory()) continue;
        try { for (const n of await fs.promises.readdir(cur)) todo.push(path.join(cur, n)); } catch {}
      }
      return total;
    }
    const found = [];
    for (const root of roots()) {
      let names = []; try { names = await fs.promises.readdir(root); } catch {}
      for (const n of names) {
        const p = path.join(root, n), size = await measure(p);
        if (size >= SHOW_MIN) found.push({ path: p, size });
      }
    }
    found.sort((a, b) => b.size - a.size);
    const items = found.slice(0, 12);
    scanned = new Set(items.map((x) => x.path));
    return { items, partial };
  }

  function reveal(p) {   // only what the last measure listed: it is selected in Finder / Explorer, nothing is opened or run
    if (!scanned.has(p) || !fs.existsSync(p)) throw new Error(t('not found'));
    if (process.env.OFFICE_NO_TERMINAL) return { ok: true };
    const [cmd, args] = process.platform === 'darwin' ? ['open', ['-R', p]] : process.platform === 'win32' ? ['explorer', [`/select,"${p}"`]] : ['xdg-open', [path.dirname(p)]];
    execFile(cmd, args, { windowsHide: false, windowsVerbatimArguments: true }, () => {});
    return { ok: true };
  }

  async function stop(id) {
    if (busy()) throw new Error(t('Someone is working: try again when the offices are quiet.'));
    const x = (await processes()).find((q) => q.id === id);   // looked up again now: the number of a process can be reused
    if (!x) return { ok: true, gone: true };
    try { process.kill(x.pid, 'SIGTERM'); } catch { throw new Error(t('It could not be closed.')); }
    return { ok: true };
  }

  async function act(body) {
    const { action, id } = body;
    if (action === 'hide') { save([...hidden().filter((x) => x !== id), String(id || '').slice(0, 80)]); return { ok: true }; }
    if (action === 'restore') { save([]); return { ok: true }; }
    if (action === 'sizes') return sizes();
    if (action === 'folders') return tidy.options(String(id || ''));
    if (action === 'office-folders') return tidy.applyOfficeFolders();
    if (action === 'plan') return tidy.plan(body);
    if (action === 'move') return tidy.move(body);
    if (action === 'undo') return tidy.undo(String(id || ''));
    if (action === 'reveal') return reveal(String(body.path || ''));
    if (action === 'stop') return stop(String(id || ''));
    if (action === 'compact') {
      const [, oid, emp] = String(id || '').split(':'), o = offices.get(oid);
      if (!o || !o.compactNow(Number(emp))) throw new Error(t('This conversation cannot be summarized now.'));
      return { ok: true };
    }
    throw new Error(t('not found'));
  }

  return { list, act };
};
