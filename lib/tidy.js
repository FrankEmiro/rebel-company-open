// The Keeper's folder tidying: it finds a project whose folders lie around outside the company folder and, only when
// the owner asks, moves them under one folder and rewrites the paths the offices use. Nothing is deleted or
// overwritten, every move is written down and can be undone. No AI: names and paths only.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');

const GENERIC = new Set(['desktop', 'documents', 'downloads', 'library', 'pictures', 'movies', 'music', 'public', 'applications', 'progetto', 'project', 'projects', 'progetti', 'backup', 'newfolder', 'nuovacartella', 'untitled', 'workspace', 'workspaces', 'archive', 'archivio', 'documenti', 'immagini']);
const TEXT = /\.(md|txt|json|js|mjs|cjs|ts|py|sh|command|bat|ps1|toml|yml|yaml|ini|conf|html|css|plist)$/i;
const PROJECTS_DIR = () => path.join(os.homedir(), '.claude', 'projects');
const encode = (p) => String(p).replace(/[^a-zA-Z0-9]/g, '-');   // how Claude Code names the folder that keeps the chats of a directory

module.exports = function tidy({ DATA, ROOT, offices, setRoot, busy, t }) {
  const JOURNAL = path.join(DATA, 'keeper-moves.json');
  const journal = () => { try { const j = JSON.parse(fs.readFileSync(JOURNAL, 'utf8')); return Array.isArray(j) ? j : []; } catch { return []; } };
  const write = (j) => fs.writeFileSync(JOURNAL, JSON.stringify(j.slice(-30), null, 1));

  const real = (p) => { try { return fs.realpathSync(p); } catch { return ''; } };
  const isDir = (p) => { try { return fs.statSync(p).isDirectory(); } catch { return false; } };
  const exists = (p) => { try { fs.lstatSync(p); return true; } catch { return false; } };
  const inside = (p, root) => !!root && (p === root || p.startsWith(root.endsWith(path.sep) ? root : root + path.sep));
  const subfolders = (dir) => { try { return fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name[0] !== '.' && d.name !== 'node_modules').map((d) => path.join(dir, d.name)); } catch { return []; } };
  const isEmpty = (p) => { try { return fs.readdirSync(p).every((n) => n === '.DS_Store'); } catch { return false; } };
  const tokens = (name) => String(name).replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

  const data = () => [...offices.values()].map((o) => o.keeper());

  // ---- which projects are scattered ----
  function families() {
    const all = data(), home = real(os.homedir()), own = [real(ROOT), real(DATA)].filter(Boolean);
    const company = real((all.find((o) => o.company) || {}).root || '');
    const inCompany = company && company !== home ? company : '';
    const places = [home, path.join(home, 'Desktop'), path.join(home, 'Documents')].map(real).filter(Boolean);
    const users = new Map();
    for (const o of all) for (const [dir, who] of o.users) { const d = real(dir); if (d) (users.get(d) || users.set(d, new Set()).get(d)).add(who); }
    const found = new Set([...places.flatMap(subfolders), ...users.keys()]);
    let cands = [...found].map(real).filter((d) => d && d !== home && d !== path.parse(d).root && !places.includes(d) && !inside(d, path.join(home, 'Library'))
      && !(inCompany && (inside(d, inCompany) || inside(inCompany, d))) && !own.some((x) => inside(d, x) || inside(x, d)));
    cands = [...new Set(cands)].filter((d, i, a) => !a.some((o) => o !== d && inside(d, o)));
    const items = cands.map((p) => ({ path: p, tk: tokens(path.basename(p)) })).filter((x) => x.tk.length)
      .sort((a, b) => a.tk.length - b.tk.length || a.path.length - b.path.length);
    const taken = new Set(), out = [];
    const homes = inCompany ? [inCompany, ...subfolders(inCompany)].flatMap(subfolders) : [];
    for (const base of items) {
      const key = base.tk.join('');
      if (taken.has(base.path) || key.length < 6 || GENERIC.has(key)) continue;
      const members = items.filter((x) => !taken.has(x.path) && base.tk.every((w, i) => x.tk[i] === w));
      const together = (m) => { const parents = new Set(m.map((x) => path.dirname(x.path))); return parents.size === 1 && tokens(path.basename([...parents][0])).join('') === key; };
      const kept = homes.find((h) => tokens(path.basename(h)).join('') === key);
      if (!(members.length > 1 && !together(members)) && !(members.length === 1 && kept && users.has(members[0].path))) continue;
      members.forEach((x) => taken.add(x.path));
      out.push({
        id: `folders:${base.tk.join('-')}`,
        name: base.tk.map((w) => w[0].toUpperCase() + w.slice(1)).join(' '),
        kept: kept || '',
        folders: members.map((x) => ({ path: x.path, empty: isEmpty(x.path), used: [...new Set([...users].filter(([d]) => inside(d, x.path)).flatMap(([, s]) => [...s]))] })),
      });
    }
    return out;
  }

  function options(id) {
    const f = families().find((x) => x.id === id);
    if (!f) throw new Error(t('not found'));
    const all = data(), company = (all.find((o) => o.company) || {}).root;
    const list = [], seen = new Set();
    const add = (key, parent) => { const p = real(parent || ''); if (p && isDir(p) && !seen.has(p) && !f.folders.some((x) => inside(p, x.path))) { seen.add(p); list.push({ key, parent: p }); } };
    if (f.kept) add('kept', path.dirname(f.kept));
    add('company', company);
    add('app', path.dirname(ROOT));
    add('here', path.dirname(f.folders[0].path));
    return { ...f, options: list, newName: f.kept ? path.basename(f.kept) : f.name };
  }

  // ---- rewriting the old paths ----
  function swapper(pairs) {
    const home = os.homedir(), map = new Map();
    for (const [a, b] of pairs) {
      map.set(a, b);
      if (inside(a, home)) map.set('~' + a.slice(home.length), inside(b, home) ? '~' + b.slice(home.length) : b);
      if (a.includes('\\')) map.set(JSON.stringify(a).slice(1, -1), JSON.stringify(b).slice(1, -1));
    }
    const keys = [...map.keys()].sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp(`(?:${keys.join('|')})(?![A-Za-z0-9_\\-]|\\.[A-Za-z0-9])`, 'g');   // "…/name" must not catch "…/name-pro"
    return (s) => String(s).replace(re, (m) => map.get(m));
  }

  function relocate(pairs, dry) {
    const swap = swapper(pairs), count = { employees: 0, tasks: 0, schedules: 0, projects: 0, offices: 0 };
    for (const o of offices.values()) {
      const c = o.relocate(swap, dry);
      for (const k of Object.keys(c)) count[k] = (count[k] || 0) + c[k];
      const next = swap(o.meta.root);
      if (next !== o.meta.root) { count.offices++; if (!dry) setRoot(o, next); }
    }
    if (!dry) for (const n of ['rooms.json', 'config.json', 'pins.json', 'loadouts.json']) {
      const f = path.join(DATA, n);
      try { const s = fs.readFileSync(f, 'utf8'), next = swap(s); if (next !== s) fs.writeFileSync(f, next); } catch {}
    }
    return count;
  }

  // ---- checks before touching anything ----
  const run = (cmd, args) => new Promise((done) => execFile(cmd, args, { timeout: 15000, maxBuffer: 8 * 1024 * 1024 }, (err, out) => done(String(out || ''))));
  async function openIn(folders) {   // programs whose working folder is in one of these (macOS and Linux)
    if (process.platform === 'win32') return [];
    const out = [];
    let pid = 0, name = '';
    for (const line of (await run('lsof', ['-a', '-d', 'cwd', '-u', String(process.getuid()), '-Fpcn'])).split('\n')) {
      if (line[0] === 'p') pid = Number(line.slice(1));
      else if (line[0] === 'c') name = line.slice(1);
      else if (line[0] === 'n' && pid !== process.pid) { const cwd = line.slice(1), f = folders.find((d) => inside(cwd, d)); if (f) out.push({ name, pid, folder: f }); }
    }
    return out;
  }

  function mentions(dirs, pairs) {
    const swap = swapper(pairs), until = Date.now() + 6000, out = [];
    let partial = false;
    const todo = [...dirs];
    try { for (const d of fs.readdirSync(PROJECTS_DIR())) { const m = path.join(PROJECTS_DIR(), d, 'memory'); if (isDir(m)) todo.push(m); } } catch {}
    const seen = new Set();
    while (todo.length) {
      if (Date.now() > until || out.length >= 30) { partial = true; break; }
      const dir = todo.shift();
      if (seen.has(dir) || inside(dir, DATA)) continue;
      seen.add(dir);
      let list = []; try { list = fs.readdirSync(dir, { withFileTypes: true }); } catch {}
      for (const e of list) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) { if (e.name[0] !== '.' && !['node_modules', 'dist', 'data', 'archivio', 'venv'].includes(e.name)) todo.push(p); continue; }
        if (!e.isFile() || !TEXT.test(e.name)) continue;
        try { if (fs.statSync(p).size > 512 * 1024) continue; const s = fs.readFileSync(p, 'utf8'); if (swap(s) !== s) out.push(p); } catch {}
        if (out.length >= 30) break;
      }
    }
    return { files: out, partial };
  }

  async function plan(body) {
    const f = families().find((x) => x.id === body.id);
    if (!f) throw new Error(t('not found'));
    const name = String(body.name || '').trim();
    if (!name || name.length > 80 || name === '.' || name === '..' || /[\\/:*?"<>|]/.test(name)) throw new Error(t('Write a valid folder name.'));
    const asked = String(body.parent || '').trim().replace(/^~(?=$|[\\/])/, os.homedir());
    const parent = path.isAbsolute(asked) ? real(asked) : '';   // an empty or relative path would mean the app's own folder
    if (!parent || !isDir(parent)) throw new Error(t('Choose an existing folder.'));
    const wanted = new Set(Array.isArray(body.pick) ? body.pick : f.folders.map((x) => x.path));
    const sources = f.folders.map((x) => x.path).filter((p) => wanted.has(p));   // only folders the check found
    if (!sources.length) throw new Error(t('Choose at least one folder.'));
    const home = real(os.homedir()), dest = path.join(parent, name);
    const moves = sources.map((from) => ({ from, to: path.join(dest, path.basename(from)) })).filter((m) => m.from !== m.to);
    const blockers = [], warnings = [];
    if (busy()) blockers.push(t('Someone is working: try again when the offices are quiet.'));
    if (!moves.length) blockers.push(t('These folders are already there.'));
    if (parent === path.parse(parent).root || inside(parent, real(ROOT)) || inside(parent, real(DATA)) || inside(parent, path.join(home, 'Library'))) blockers.push(t('This is not a good place for your projects: choose another folder.'));
    if (exists(dest) && !isDir(dest)) blockers.push(t('A file with that name is already there.'));
    for (const m of moves) {
      if (inside(dest, m.from)) blockers.push(t('The new folder would be inside “{f}”: choose another name or place.', { f: path.basename(m.from) }));
      else if (exists(m.to)) blockers.push(t('Something called “{f}” is already in the new place.', { f: path.basename(m.to) }));
      try { if (fs.statSync(parent).dev !== fs.statSync(m.from).dev) blockers.push(t('“{f}” is on another disk: move it by hand.', { f: path.basename(m.from) })); } catch {}
      try { if (fs.statSync(path.join(m.from, '.git')).isFile() || fs.readdirSync(path.join(m.from, '.git', 'worktrees')).length) warnings.push(t('“{f}” uses git worktrees: after the move run “git worktree repair”.', { f: path.basename(m.from) })); } catch {}
      if ([m.from, ...subfolders(m.from)].some((d) => exists(path.join(d, 'pyvenv.cfg')))) warnings.push(t('“{f}” contains a Python environment: it may have to be created again.', { f: path.basename(m.from) }));
    }
    for (const p of await openIn(moves.map((m) => m.from))) blockers.push(t('“{p}” is open in “{f}”: close it first.', { p: p.name, f: path.basename(p.folder) }));
    for (let d = parent; d !== path.dirname(d); d = path.dirname(d)) if (exists(path.join(d, '.git'))) { warnings.push(t('The new place is inside another git project (“{f}”): your folders keep their own history and should not be added to it.', { f: path.basename(d) })); break; }
    const pairs = moves.map((m) => [m.from, m.to]);
    const found = pairs.length ? mentions([...sources, ...data().map((o) => o.root)], pairs) : { files: [], partial: false };
    return { id: f.id, name, parent, dest, moves, updates: pairs.length ? relocate(pairs, true) : {}, blockers: [...new Set(blockers)], warnings: [...new Set(warnings)], mentions: found };
  }

  // the chats Claude Code keeps for a folder (and its memory) follow it, so the employees can go on where they were
  function chatsFollow(from, to, done) {
    const rel = [''];
    for (const a of subfolders(from)) { rel.push(path.relative(from, a)); for (const b of subfolders(a)) rel.push(path.relative(from, b)); }
    for (const o of data()) for (const [dir] of o.users) if (inside(dir, from)) rel.push(path.relative(from, dir));
    for (const r of new Set(rel)) {
      const a = path.join(PROJECTS_DIR(), encode(path.join(from, r))), b = path.join(PROJECTS_DIR(), encode(path.join(to, r)));
      if (!isDir(a)) continue;
      if (!exists(b)) done.push([a, b]);
      else for (const n of fs.readdirSync(a)) if (!exists(path.join(b, n))) done.push([path.join(a, n), path.join(b, n)]);
    }
  }

  let moving = false;
  async function move(body) {
    if (moving) throw new Error(t('A move is already under way.'));
    moving = true;
    try {
      const p = await plan(body);
      if (p.blockers.length) throw new Error(p.blockers[0]);
      const chats = [];
      for (const m of p.moves) chatsFollow(m.from, m.to, chats);   // listed before the move, while the folders are still there
      const made = !exists(p.dest), moved = [];
      if (made) fs.mkdirSync(p.dest);
      try {
        for (const m of p.moves) { fs.renameSync(m.from, m.to); moved.push(m); }
      } catch (e) {
        for (const m of moved.reverse()) try { fs.renameSync(m.to, m.from); } catch {}
        if (made) try { fs.rmdirSync(p.dest); } catch {}
        throw new Error(t('It could not be moved, nothing has changed: {e}', { e: e.message }));
      }
      const entry = { id: Date.now().toString(36), ts: new Date().toISOString(), family: p.id, name: p.name, dest: p.dest, made, moves: p.moves, chats: [], links: [] };
      write([...journal(), entry]);
      for (const [a, b] of chats) try { fs.renameSync(a, b); entry.chats.push([a, b]); } catch {}
      if (body.link) for (const m of p.moves) try { fs.symlinkSync(m.to, m.from, 'junction'); entry.links.push(m.from); } catch {}
      const updates = relocate(p.moves.map((m) => [m.from, m.to]), false);
      write([...journal().filter((x) => x.id !== entry.id), entry]);
      return { ok: true, move: entry.id, dest: p.dest, updates };
    } finally { moving = false; }
  }

  async function undo(id) {
    if (moving) throw new Error(t('A move is already under way.'));
    moving = true;
    try {
      const j = journal(), x = j.find((e) => e.id === id && !e.undone);
      if (!x) throw new Error(t('not found'));
      if (busy()) throw new Error(t('Someone is working: try again when the offices are quiet.'));
      const ours = (p) => x.links.includes(p) && fs.lstatSync(p).isSymbolicLink();
      for (const m of x.moves) {
        if (!isDir(m.to)) throw new Error(t('“{f}” is not where it was moved: it cannot be undone from here.', { f: path.basename(m.to) }));
        if (exists(m.from) && !ours(m.from)) throw new Error(t('Something called “{f}” is already in the old place.', { f: path.basename(m.from) }));
      }
      const open = await openIn(x.moves.map((m) => m.to));
      if (open.length) throw new Error(t('“{p}” is open in “{f}”: close it first.', { p: open[0].name, f: path.basename(open[0].folder) }));
      for (const m of x.moves) { if (exists(m.from)) fs.unlinkSync(m.from); fs.renameSync(m.to, m.from); }   // unlink: only the shortcut left by the move
      for (const [a, b] of [...x.chats].reverse()) try { if (!exists(a)) fs.renameSync(b, a); } catch {}
      relocate(x.moves.map((m) => [m.to, m.from]), false);
      if (x.made) try { fs.rmdirSync(x.dest); } catch {}   // only if it is empty
      x.undone = true; write(j);
      return { ok: true };
    } finally { moving = false; }
  }

  const moves = () => journal().filter((x) => !x.undone).slice(-5).reverse().map((x) => ({ id: x.id, ts: x.ts, name: x.name, dest: x.dest, folders: x.moves.map((m) => path.basename(m.from)) }));


  // ---- offices that share one folder: each one gets its own (nothing is moved, only the office's folder changes) ----
  const slug = (n) => String(n).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'office';
  function officeFolders() {
    const list = [...offices.values()].map((o) => ({ o, root: real(o.meta.root) })), company = list.find((x) => x.o.meta.company);
    if (!company || !company.root) return [];
    const taken = new Set(list.map((x) => x.root)), out = [];
    for (const x of list) {
      if (x.o.meta.company || !x.root) continue;
      const mates = list.filter((y) => y !== x && y.root === x.root);
      if (!mates.length || mates.every((y) => y.o.meta.parent === x.o.id || x.o.meta.parent === y.o.id)) continue;   // alone, or a sub-office living in its parent's folder
      if (x.root !== company.root) continue;   // only the ones that sit in the company folder itself
      const toks = tokens(x.o.meta.name).filter((w) => w.length >= 4);
      let best = null;
      for (const d of subfolders(company.root)) {
        const dt = tokens(path.basename(d).replace(/^\d+[-_ ]*/, ''));
        const at = toks.findIndex((w) => dt.includes(w));
        if (at >= 0 && !taken.has(real(d)) && (!best || at < best.at)) best = { at, dir: d };
      }
      const dest = best ? best.dir : (() => { let d = path.join(company.root, slug(x.o.meta.name)), n = 2; while (exists(d) && taken.has(real(d))) d = path.join(company.root, slug(x.o.meta.name) + '-' + n++); return d; })();
      taken.add(real(dest) || dest);
      out.push({ office: x.o.id, name: x.o.meta.name, from: x.o.meta.root, to: dest, exists: isDir(dest) });
    }
    return out;
  }
  function applyOfficeFolders() {
    const plan = officeFolders(), done = [];
    for (const p of plan) {
      if (!isDir(p.to)) fs.mkdirSync(p.to, { recursive: true });
      setRoot(offices.get(p.office), p.to);
      done.push(p);
    }
    return { ok: true, offices: done };
  }

  return { families, options, plan, move, undo, moves, officeFolders, applyOfficeFolders };
};
