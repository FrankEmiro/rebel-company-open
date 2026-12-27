// Move a whole Rebel Company to another computer or to a server: "Export everything" makes one file, "Import" puts it on the other side.
// What travels: offices, employees, messages, tasks, projects, schedules, faces, the conversations of the employees (Claude Code sessions)
// and, if asked, the files of the working folders. What never travels: the vault, tokens, licences, the Claude sign-in, the access passphrase.
// The import is only staged by the running program: it is applied at the next start (before any database is opened), with a copy of the
// old data in data/backups/before-import-*, and it is undone by itself if something fails.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile, execFileSync } = require('child_process');
const { DatabaseSync } = require('node:sqlite');

const FORMAT = 1;
const DATA_SHARED = ['avatars', 'skills', 'themes.json', 'loadouts.json', 'pins.json'];
const DATA_BACKUP = ['emp-skills', 'rooms.json', 'notifications.json', 'direct-links.json', 'plans', 'plugin-data', 'logo.png', 'vault.enc'];   // only in an automatic backup (lib/backup.js), and put back only on the same computer. The vault stays encrypted: its key never leaves the computer
const EXT = '.rebel-export';
const run = (cmd, args, opts) => new Promise((ok, ko) => execFile(cmd, args, { maxBuffer: 1e8, ...opts }, (e, so, se) => e ? ko(Object.assign(new Error(String(se || e.message).slice(0, 300)), { code: e.code })) : ok(String(so))));
const enc = (p) => String(p).replace(/[^a-zA-Z0-9]/g, '-');   // how Claude Code names the folder of a working directory
const claudeHome = () => process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
const slug = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const sepOf = (p) => (String(p).includes('\\') && !String(p).includes('/') ? '\\' : '/');
const parts = (p) => String(p).split(/[\\/]+/).filter((x, i) => x || i === 0);
const inside = (p, root) => { const a = parts(p), b = parts(root); return b.length <= a.length && b.every((x, i) => x === a[i]); };
const relParts = (p, root) => parts(p).slice(parts(root).length);
const semver = (v) => String(v || '0').split('.').map((n) => parseInt(n, 10) || 0);
const newer = (a, b) => { const x = semver(a), y = semver(b); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };

function findSession(sid) {   // the conversation of an employee: ~/.claude/projects/<folder>/<sid>.jsonl (and a folder with the same name for the extras)
  if (!/^[0-9a-zA-Z-]{8,}$/.test(String(sid || ''))) return null;
  const base = path.join(claudeHome(), 'projects');
  let dirs = []; try { dirs = fs.readdirSync(base); } catch { return null; }
  for (const d of dirs) {
    const f = path.join(base, d, sid + '.jsonl');
    if (fs.existsSync(f)) { const x = path.join(base, d, sid); return { file: f, extra: fs.existsSync(x) && fs.statSync(x).isDirectory() ? x : null }; }
  }
  return null;
}

// ───────── apply: runs at the start of the program, before anything opens a database ─────────
function applyPending({ DATA, PROJECT_ROOT, log = () => {} }) {
  const dir = path.join(DATA, 'imports'), marker = path.join(dir, 'apply'), pend = path.join(dir, 'pending' + EXT);
  if (!fs.existsSync(marker) || !fs.existsSync(pend)) return null;
  try { fs.rmSync(marker, { force: true }); } catch {}   // whatever happens, it is tried only once
  const stamp = Date.now(), rep = { ts: new Date().toISOString(), ok: false, offices: 0, employees: 0, sessions: 0, files: 0, notes: [] };
  const info = readJson(path.join(dir, 'pending.json'), {}) || {};   // for a restore from a backup: where its conversations and files are
  const NAMES = ['offices.json', 'office.db', 'office.db-wal', 'office.db-shm', 'offices', 'avatars', 'themes.json', 'loadouts.json', 'pins.json', 'skills', 'emp-skills', 'rooms.json'], existed = new Set();
  let started = false;   // nothing of the current data is touched before this is true
  const x = path.join(dir, 'x-' + stamp), bk = path.join(DATA, 'backups', 'before-import-' + stamp), moved = [];
  const mv = (n) => { const s = path.join(DATA, n); if (fs.existsSync(s)) { fs.renameSync(s, path.join(bk, n)); moved.push(n); } };
  try {
    fs.mkdirSync(x, { recursive: true }); fs.mkdirSync(bk, { recursive: true });
    execFileSync('tar', ['-xf', 'pending' + EXT, '-C', 'x-' + stamp], { cwd: dir, stdio: 'ignore' });
    const man = readJson(path.join(x, 'manifest.json'), null);
    if (!man || man.format !== FORMAT || !Array.isArray(man.registry)) throw new Error('not a Rebel Company export');
    const same = !!man.backup && man.data === DATA;   // a backup put back where it was made: folders and accounts stay the same
    if (fs.existsSync(path.join(x, 'data', 'apps'))) NAMES.push('apps');   // an older export without apps leaves the ones of today where they are
    started = true;
    for (const n of NAMES) if (fs.existsSync(path.join(DATA, n))) existed.add(n);
    for (const n of NAMES) mv(n);
    // where each office's folder goes on this side: the same place relative to the project root, or a new folder under it
    const NP = PROJECT_ROOT, OP = man.projectRoot, reg = man.registry.map((e) => ({ ...e })), used = new Set();
    const byLen = [...reg].sort((a, b) => parts(a.root).length - parts(b.root).length);
    for (const e of byLen) {
      if (same) { e.had = fs.existsSync(e.root); try { fs.mkdirSync(e.root, { recursive: true }); e.newRoot = e.root; used.add(path.basename(e.root)); continue; } catch {} }
      const parent = byLen.filter((o) => o !== e && o.newRoot && inside(e.root, o.root)).sort((a, b) => parts(b.root).length - parts(a.root).length)[0];
      if (OP && inside(e.root, OP)) e.newRoot = path.join(NP, ...relParts(e.root, OP));
      else if (parent) e.newRoot = path.join(parent.newRoot, ...relParts(e.root, parent.root));
      else { let n = slug(e.name) || e.id, k = 2; const base = n; while (used.has(n)) n = base + '-' + k++; e.newRoot = path.join(NP, n); }
      used.add(path.basename(e.newRoot));
    }
    const maps = reg.map((e) => [e.root, e.newRoot]).sort((a, b) => parts(b[0]).length - parts(a[0]).length);
    const mapPath = (p) => { p = String(p || ''); if (!p) return ''; for (const [o, n] of maps) if (inside(p, o)) return path.join(n, ...relParts(p, o)); return same ? p : ''; };
    for (const e of reg) {
      fs.mkdirSync(e.newRoot, { recursive: true });
      if (e.had) continue;   // the folder is still there: the files of today are not touched
      const fdir = info.filesDir && man.backup ? info.filesDir : path.join(x, 'files'), tgz = path.join(fdir, e.id + '.tgz');
      if (fs.existsSync(tgz)) { try { execFileSync('tar', ['-xzkf', e.id + '.tgz', '-C', e.newRoot], { cwd: fdir, stdio: 'ignore' }); rep.files++; } catch (err) { if (!(err.status === 1)) throw err; rep.files++; } }
    }
    const sessMap = new Map((man.sessions || []).map((s) => [s.sid, s]));
    for (const e of reg) {
      const src = path.join(x, 'dbs', e.id + '.db'); if (!fs.existsSync(src)) continue;
      const dest = e.legacy ? path.join(DATA, 'office.db') : path.join(DATA, 'offices', e.id, 'office.db');
      fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.copyFileSync(src, dest);
      const db = new DatabaseSync(dest);
      try {
        const cols = new Set(db.prepare('PRAGMA table_info(employees)').all().map((c) => c.name));   // an older export may not have every column yet
        const emps = db.prepare('SELECT * FROM employees').all();
        let lost = 0;
        for (const m of emps) {
          const cwd = mapPath(m.cwd), sets = { cwd, add_dirs: String(m.add_dirs || '').split(',').map((d) => mapPath(d.trim())).filter(Boolean).join(','), oc_dir: mapPath(m.oc_dir), account: same ? m.account : '', status: 'idle' };
          if (m.cwd && !cwd) lost++;
          const ks = Object.keys(sets).filter((k) => cols.has(k));
          db.prepare(`UPDATE employees SET ${ks.map((k) => k + '=?').join(', ')} WHERE id=?`).run(...ks.map((k) => sets[k]), m.id);
          if (m.session_id && sessMap.has(m.session_id)) {   // the conversation goes where Claude Code looks for it from the new working folder
            const s = sessMap.get(m.session_id), f = path.join(x, 'sessions', s.sid + '.jsonl');
            if (man.backup && info.conv && /^[0-9a-zA-Z-]{8,}$/.test(s.sid) && !findSession(s.sid) && fs.existsSync(path.join(info.conv, s.sid + '.tgz'))) { fs.mkdirSync(path.join(x, 'sessions'), { recursive: true }); try { execFileSync('tar', ['-xzf', s.sid + '.tgz', '-C', path.join(x, 'sessions')], { cwd: info.conv, stdio: 'ignore' }); } catch { rep.notes.push(`${m.name}: the conversation could not be read from the backup`); } }
            if (fs.existsSync(f)) {
              const to = path.join(claudeHome(), 'projects', enc(cwd || e.newRoot)); fs.mkdirSync(to, { recursive: true });
              if (!fs.existsSync(path.join(to, s.sid + '.jsonl'))) { fs.copyFileSync(f, path.join(to, s.sid + '.jsonl')); const ex = path.join(x, 'sessions', s.sid); if (fs.existsSync(ex)) fs.cpSync(ex, path.join(to, s.sid), { recursive: true }); rep.sessions++; }
            }
          }
          rep.employees++;
        }
        if (lost) rep.notes.push(`${e.name}: ${lost} employee(s) had a working folder outside the office folder: they use the office folder now`);
        try { for (const t of db.prepare('SELECT rowid AS r, path FROM touched').all()) { const n = mapPath(t.path); if (n && n !== t.path) db.prepare('UPDATE touched SET path=? WHERE rowid=?').run(n, t.r); } } catch {}
        try { for (const p of db.prepare("SELECT id, folder FROM projects WHERE folder<>''").all()) db.prepare('UPDATE projects SET folder=? WHERE id=?').run(mapPath(p.folder), p.id); } catch {}
        if (!same) try { db.exec("DELETE FROM settings WHERE key='claude_account'"); } catch {}
        db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
      } finally { db.close(); }
      rep.offices++;
    }
    fs.writeFileSync(path.join(DATA, 'offices.json'), JSON.stringify(reg.map(({ newRoot, had, ...e }) => ({ ...e, root: newRoot })), null, 1));
    if (same) for (const n of DATA_BACKUP) { const s = path.join(x, 'data', n), d = path.join(DATA, n); if (fs.existsSync(s) && !fs.existsSync(d)) { fs.cpSync(s, d, { recursive: true }); if (n === 'vault.enc') fs.chmodSync(d, 0o600); } }   // what is missing comes back; the vault of today is never replaced
    for (const n of DATA_SHARED) { const s = path.join(x, 'data', n); if (fs.existsSync(s)) fs.cpSync(s, path.join(DATA, n), { recursive: true }); }
    if (NAMES.includes('apps')) fs.cpSync(path.join(x, 'data', 'apps'), path.join(DATA, 'apps'), { recursive: true });
    if (man.lang) { const cf = path.join(DATA, 'config.json'), c = readJson(cf, {}); if (!c.lang) { c.lang = man.lang; fs.writeFileSync(cf, JSON.stringify(c, null, 1)); } }
    rep.ok = true; rep.backup = bk; rep.from = man.app;
    if (!same) rep.notes.push('The vault and the sign-in of Claude are not moved: fill the vault again and sign in to Claude on this side.');
    fs.rmSync(pend, { force: true });
  } catch (err) {
    rep.error = String(err.message || err).slice(0, 300);
    // undo: only what was moved to the backup is put back (and what the import wrote in its place is removed); nothing else is touched
    if (started) for (const n of NAMES) { if (!moved.includes(n) && existed.has(n)) continue; try { fs.rmSync(path.join(DATA, n), { recursive: true, force: true }); } catch {} if (moved.includes(n)) try { fs.renameSync(path.join(bk, n), path.join(DATA, n)); } catch {} }
  } finally {
    try { fs.rmSync(x, { recursive: true, force: true }); } catch {}
    try { fs.writeFileSync(path.join(dir, 'last-import.json'), JSON.stringify(rep, null, 1)); } catch {}
    log(rep.ok ? `import applied: ${rep.offices} offices, ${rep.employees} employees, ${rep.sessions} conversations` : `import failed: ${rep.error}`);
  }
  return rep;
}

// ───────── export and staging of an import, used by the routes of the program ─────────
module.exports = function migrate({ apps, DATA, ROOT, PROJECT_ROOT, offices, version, lang, t }) {
  const EXP = path.join(DATA, 'exports'), IMP = path.join(DATA, 'imports');
  const REG = path.join(DATA, 'offices.json');
  let job = { state: 'idle' };
  const pendFile = path.join(IMP, 'pending' + EXT);
  const sz = (f) => { try { return fs.statSync(f).size; } catch { return 0; } };
  const lastExport = () => { try { return fs.readdirSync(EXP).filter((n) => n.endsWith(EXT)).sort().pop() || null; } catch { return null; } };

  async function doExport(opts) {
    const id = Date.now().toString(36), stageName = 'stage-' + id, stage = path.join(EXP, stageName);
    fs.mkdirSync(path.join(stage, 'dbs'), { recursive: true }); fs.mkdirSync(path.join(stage, 'sessions'), { recursive: true }); fs.mkdirSync(path.join(stage, 'files'), { recursive: true }); fs.mkdirSync(path.join(stage, 'data'), { recursive: true });
    try {
      const reg = readJson(REG, []).filter((e) => e && e.id && e.root && offices.has(e.id));
      const man = { format: FORMAT, app: version, created: new Date().toISOString(), platform: process.platform, projectRoot: PROJECT_ROOT, lang: lang(), files: !!opts.files, registry: reg, offices: [], sessions: [] };
      job.step = t('copying the databases');
      for (const e of reg) {
        const o = offices.get(e.id), f = path.join(stage, 'dbs', e.id + '.db');
        o.snapshot(f);
        const db = new DatabaseSync(f, { readOnly: true });
        try {
          const emps = db.prepare('SELECT name, session_id FROM employees').all();
          man.offices.push({ id: e.id, name: e.name, employees: emps.length });
          job.step = t('copying the conversations');
          for (const m of emps) { if (!m.session_id) continue; const s = findSession(m.session_id); if (!s) continue; fs.copyFileSync(s.file, path.join(stage, 'sessions', m.session_id + '.jsonl')); if (s.extra) fs.cpSync(s.extra, path.join(stage, 'sessions', m.session_id), { recursive: true }); man.sessions.push({ sid: m.session_id, office: e.id, employee: m.name }); }
        } finally { db.close(); }
      }
      for (const n of DATA_SHARED) { const s = path.join(DATA, n); if (fs.existsSync(s)) fs.cpSync(s, path.join(stage, 'data', n), { recursive: true }); }
      if (apps) apps.snapshot(path.join(stage, 'data', 'apps'));
      if (opts.files) {
        const skip = [DATA, ROOT];
        for (const e of reg) {
          if (reg.some((o) => o !== e && o.root !== e.root && inside(e.root, o.root))) continue;   // inside another office's folder: it travels with that one
          if (reg.some((o) => o !== e && o.root === e.root && reg.indexOf(o) < reg.indexOf(e))) continue;
          if (!fs.existsSync(e.root)) continue;
          job.step = t('packing the files of {n}', { n: e.name });
          const ex = ['--exclude=node_modules', '--exclude=.DS_Store', '--exclude=.env', '--exclude=.env.*'];
          for (const s of skip) if (s !== e.root && inside(s, e.root)) ex.push('--exclude=./' + relParts(s, e.root).join('/'));
          try { await run('tar', ['-czf', path.join('files', e.id + '.tgz'), '-C', e.root, ...ex, '.'], { cwd: stage }); }
          catch (err) { if (err.code !== 1) throw err; }   // 1 = a file changed while it was read: the rest is fine
        }
      }
      fs.writeFileSync(path.join(stage, 'manifest.json'), JSON.stringify(man, null, 1));
      job.step = t('making the file');
      const d = new Date(), pad = (n) => String(n).padStart(2, '0');
      const name = `RebelCompany-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${EXT}`;
      await run('tar', ['-cf', name, '-C', stageName, '.'], { cwd: EXP });
      for (const old of fs.readdirSync(EXP).filter((n) => n.endsWith(EXT)).sort().slice(0, -2)) fs.rmSync(path.join(EXP, old), { force: true });
      job = { state: 'done', file: name, size: sz(path.join(EXP, name)), offices: man.offices.length, employees: man.offices.reduce((a, b) => a + b.employees, 0), sessions: man.sessions.length, files: !!opts.files };
    } catch (err) { job = { state: 'error', error: String(err.message || err).slice(0, 300) }; }
    finally { try { fs.rmSync(stage, { recursive: true, force: true }); } catch {} }
  }

  const api = {
    start(opts) { if (job.state === 'running') return false; job = { state: 'running', step: t('starting') }; fs.mkdirSync(EXP, { recursive: true }); doExport(opts || {}); return true; },
    status() {
      const pending = fs.existsSync(pendFile) ? readJson(path.join(IMP, 'pending.json'), null) : null;
      const f = lastExport();
      return { job, ready: f ? { file: f, size: sz(path.join(EXP, f)) } : null, pending, last: readJson(path.join(IMP, 'last-import.json'), null) };
    },
    exportPath() { const f = lastExport(); return f ? path.join(EXP, f) : null; },
    discardExport() { const f = lastExport(); if (f) fs.rmSync(path.join(EXP, f), { force: true }); if (job.state === 'done') job = { state: 'idle' }; },
    async upload({ name, id, offset, data, done }) {
      if (!/^[a-z0-9]{6,20}$/.test(String(id || ''))) throw new Error(t('bad request'));
      fs.mkdirSync(IMP, { recursive: true });
      const part = path.join(IMP, '.part-' + id), buf = Buffer.from(String(data || ''), 'base64'), off = Number(offset) || 0;
      if (off === 0) fs.writeFileSync(part, buf);
      else { if (sz(part) !== off) throw new Error(t('the upload is out of order: start again')); fs.appendFileSync(part, buf); }
      if (sz(part) > 16 * 1024 ** 3) { fs.rmSync(part, { force: true }); throw new Error(t('the file is too big')); }
      if (!done) return { ok: true };
      return accept(part, name);
    },
    async stage(file, name, from) {   // a copy of the automatic backup, already on a disk of this computer
      fs.mkdirSync(IMP, { recursive: true }); const part = path.join(IMP, '.part-restore'); await fs.promises.copyFile(file, part); return accept(part, name, from);
    },
    discardPending() { for (const n of ['pending' + EXT, 'pending.json', 'apply']) fs.rmSync(path.join(IMP, n), { force: true }); },
    markApply() { if (!fs.existsSync(pendFile)) return false; fs.writeFileSync(path.join(IMP, 'apply'), String(Date.now())); return true; },
  };
  async function accept(part, name, from) {   // a complete file: is it ours, and can this version read it?
      const inTar = (n) => run('tar', ['-xOf', path.basename(part), n], { cwd: IMP });
      let man = null;
      try { man = JSON.parse(await inTar('manifest.json').catch(() => inTar('./manifest.json'))); } catch { man = null; }
      if (!man || man.format !== FORMAT || !Array.isArray(man.registry)) { fs.rmSync(part, { force: true }); throw new Error(t('this is not a Rebel Company export file')); }
      if (newer(man.app, version)) { fs.rmSync(part, { force: true }); throw new Error(t('the file comes from a newer version ({v}): update this one first', { v: man.app })); }
      fs.renameSync(part, pendFile);
      const sum = { app: man.app, created: man.created, platform: man.platform, files: !!man.files, offices: man.offices, sessions: (man.sessions || []).length, size: sz(pendFile), name: String(name || '').slice(0, 120), ...(from ? { backup: true, ...from } : {}) };
      fs.writeFileSync(path.join(IMP, 'pending.json'), JSON.stringify(sum));
      return { ok: true, pending: sum };
  }
  return api;
};
module.exports.parts = { FORMAT, EXT, run, readJson, inside, relParts, findSession, DATA_SHARED, DATA_BACKUP };
module.exports.applyPending = applyPending;
module.exports.EXT = EXT;
