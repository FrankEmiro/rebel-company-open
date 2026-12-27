// Automatic backup: off until the owner turns it on and chooses a folder (better on another disk). Once a night, or as soon as the computer is on.
// Inside the chosen folder: RebelCompany-<id>/  dated files (offices, messages, tasks, notes, settings: small, the last ones are kept)
//                                              conversations/<session>.tgz and, if asked, files/<office>.tgz: ONE copy each, redone only when something changed.
// The dated files have the same format as "Move to another computer" (lib/migrate.js), and a restore goes through the same import.
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');
const { FORMAT, EXT, run, readJson, inside, relParts, findSession, DATA_SHARED, DATA_BACKUP } = require('./migrate').parts;

const NAME = /^RebelCompany-backup-\d{8}-\d{6}\.rebel-export$/, HOME = /^RebelCompany-[0-9a-f]{6}$/;
const tar = (args, cwd) => (process.platform === 'win32' ? run('tar', args, { cwd }) : run('nice', ['-n', '15', 'tar', ...args], { cwd })).catch((e) => { if (e.code !== 1) throw e; });   // 1 = a file changed while it was read: the rest is fine
const list = (d) => { try { return fs.readdirSync(d); } catch { return []; } };
const stat = (f) => { try { return fs.statSync(f); } catch { return null; } };
const free = (d) => { try { const s = fs.statfsSync(d); return Number(s.bavail) * Number(s.bsize); } catch { return null; } };

module.exports = function backup({ apps, DATA, ROOT, PROJECT_ROOT, offices, version, lang, t, notify, migrate }) {
  const F = path.join(DATA, 'backup.json');
  let C = { on: false, dir: '', keep: 7, files: false, id: '', last: null, tried: '', ...readJson(F, {}) }, job = null;
  const save = () => { fs.writeFileSync(F + '.tmp', JSON.stringify(C, null, 1)); fs.renameSync(F + '.tmp', F); };
  const home = () => path.join(C.dir, 'RebelCompany-' + C.id);
  const dated = (d) => list(d).filter((n) => NAME.test(n)).sort();
  const day = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

  function check(dir) {   // the folder must be there, be writable and be outside the program
    dir = String(dir || '').trim();
    if (!dir || !path.isAbsolute(dir)) throw new Error(t('choose the folder for the copies'));
    if (!(stat(dir) || { isDirectory: () => false }).isDirectory()) throw new Error(t('the folder is not there: is the disk connected?'));
    const real = fs.realpathSync(dir);
    if (inside(real, fs.realpathSync(DATA)) || inside(real, fs.realpathSync(ROOT))) throw new Error(t('choose a folder outside the program'));
    const p = path.join(dir, '.rebel-company-' + process.pid);
    try { fs.writeFileSync(p, ''); fs.rmSync(p, { force: true }); } catch { throw new Error(t('I cannot write in this folder')); }
    return dir;
  }
  // a file is written next to its place and takes it only when it is complete: a copy cut in half never replaces a good one
  async function pack(dest, args) {
    const part = path.basename(dest) + '.part', d = path.dirname(dest), t0 = new Date();
    try { await tar(['-czf', part, ...args], d); if (!(stat(path.join(d, part)) || {}).size) throw new Error('empty copy'); fs.utimesSync(path.join(d, part), t0, t0); fs.renameSync(path.join(d, part), dest); }   // dated when it began: what is written meanwhile counts as new
    catch (e) { try { fs.rmSync(path.join(d, part), { force: true }); } catch {} throw e; }
  }
  async function make() {
    check(C.dir);
    const H = home(), conv = path.join(H, 'conversations'), fdir = path.join(H, 'files'), tmp = path.join(DATA, 'exports', 'backup-stage');
    fs.mkdirSync(conv, { recursive: true }); fs.rmSync(tmp, { recursive: true, force: true });
    for (const d of ['dbs', 'data']) fs.mkdirSync(path.join(tmp, d), { recursive: true });
    try {
      const reg = readJson(path.join(DATA, 'offices.json'), []).filter((e) => e && e.id && e.root && offices.has(e.id));
      const man = { format: FORMAT, backup: true, data: DATA, app: version, created: new Date().toISOString(), platform: process.platform, projectRoot: PROJECT_ROOT, lang: lang(), files: C.files, registry: reg, offices: [], sessions: [] };
      job.step = t('copying the databases');
      for (const e of reg) {
        const f = path.join(tmp, 'dbs', e.id + '.db'); offices.get(e.id).snapshot(f);
        const db = new DatabaseSync(f, { readOnly: true });
        try { const emps = db.prepare('SELECT name, session_id FROM employees').all(); man.offices.push({ id: e.id, name: e.name, employees: emps.length }); for (const m of emps) if (m.session_id) man.sessions.push({ sid: m.session_id, office: e.id, employee: m.name }); } finally { db.close(); }
      }
      for (const n of [...DATA_SHARED, ...DATA_BACKUP]) { const s = path.join(DATA, n); if (fs.existsSync(s)) await fs.promises.cp(s, path.join(tmp, 'data', n), { recursive: true }); }
      if (apps) apps.snapshot(path.join(tmp, 'data', 'apps'));
      job.step = t('copying the conversations');
      const found = [];
      for (const s of man.sessions) {
        const x = findSession(s.sid); if (!x) continue; found.push(s);
        const dest = path.join(conv, s.sid + '.tgz'), old = stat(dest), src = stat(x.file);
        if (old && src && old.mtimeMs > src.mtimeMs) continue;   // unchanged since the last copy
        await pack(dest, ['-C', path.dirname(x.file), s.sid + '.jsonl', ...(x.extra ? [s.sid] : [])]);
      }
      man.sessions = found;
      if (C.files) {
        fs.mkdirSync(fdir, { recursive: true });
        for (const e of reg) {
          if (reg.some((o) => o !== e && o.root !== e.root && inside(e.root, o.root)) || reg.some((o) => o !== e && o.root === e.root && reg.indexOf(o) < reg.indexOf(e)) || !fs.existsSync(e.root)) continue;   // it travels with the office around it
          job.step = t('packing the files of {n}', { n: e.name });
          const ex = ['--exclude=node_modules', '--exclude=.DS_Store', '--exclude=.env', '--exclude=.env.*'];
          for (const s of [DATA, ROOT, H]) if (s !== e.root && inside(s, e.root)) ex.push('--exclude=./' + relParts(s, e.root).join('/'));
          await pack(path.join(fdir, e.id + '.tgz'), [...ex, '-C', e.root, '.']);
        }
      }
      fs.writeFileSync(path.join(tmp, 'manifest.json'), JSON.stringify(man, null, 1));
      job.step = t('making the file');
      const d = new Date(), pad = (n) => String(n).padStart(2, '0');
      const name = `RebelCompany-backup-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}${EXT}`;
      await pack(path.join(H, name), ['-C', tmp, '.']);
      // only now, with the new copy in place, the oldest go away, and with them the conversations nobody refers to any more
      const all = dated(H); for (const n of all.slice(0, -C.keep)) fs.rmSync(path.join(H, n), { force: true });
      try {
        const used = new Set(found.map((s) => s.sid));
        for (const n of dated(H)) if (n !== name) for (const s of JSON.parse(await run('tar', ['-xzOf', n, './manifest.json'], { cwd: H })).sessions) used.add(s.sid);
        for (const n of list(conv)) if (/\.tgz$/.test(n) && !used.has(n.slice(0, -4))) fs.rmSync(path.join(conv, n), { force: true });
      } catch {}   // an old copy cannot be read: nothing more is removed
      return name;
    } finally { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {} }
  }
  function go() {
    if (job) return false;
    job = { step: t('starting') }; C.tried = new Date().toISOString(); save();
    const t0 = Date.now();
    make().then((file) => { C.last = { ts: new Date().toISOString(), file, secs: Math.round((Date.now() - t0) / 1000) }; C.error = ''; })
      .catch((e) => {
        C.error = e.code === 'ENOSPC' || /no space/i.test(e.message) ? t('the disk is full') : String(e.message || e).slice(0, 200);
        notify({ kind: 'decide', type: 'backup', key: 'backup', title: t('The automatic backup did not work'), body: `${C.error}. ${C.last ? t('Last good copy: {d}', { d: new Date(C.last.ts).toLocaleDateString(lang()) }) : t('There is no copy yet.')}` });
      })
      .finally(() => { job = null; try { save(); } catch {} });
    return true;
  }
  function tick(now = new Date()) {   // every ten minutes: one copy a day after 3 in the morning; after a failure it tries again every six hours
    if (!C.on || job || now.getHours() < 3) return false;
    if (C.last && day(new Date(C.last.ts)) === day(now)) return false;
    if (C.error && C.tried && now - new Date(C.tried) < 6 * 3600e3) return false;
    return go();
  }
  setTimeout(() => tick(), 3 * 60e3).unref(); setInterval(() => tick(), 10 * 60e3).unref();

  function copies() {   // every company saved in the chosen folder: on a new computer you point at the old disk and find them
    const out = [];
    for (const h of list(C.dir).filter((n) => HOME.test(n))) for (const n of dated(path.join(C.dir, h))) { const s = stat(path.join(C.dir, h, n)); if (s) out.push({ id: `${h}/${n}`, mine: h === 'RebelCompany-' + C.id, ts: s.mtime.toISOString(), size: s.size }); }
    return out.sort((a, b) => b.ts.localeCompare(a.ts)).slice(0, 60);
  }
  const weigh = (d) => list(d).reduce((a, n) => { const s = stat(path.join(d, n)); return a + (!s ? 0 : s.isDirectory() ? weigh(path.join(d, n)) : s.size); }, 0);
  return {
    tick,
    status() {
      const there = !!C.dir && !!stat(C.dir), a = there && stat(C.dir), b = stat(DATA);
      return { on: C.on, dir: C.dir, keep: C.keep, files: C.files, last: C.last, error: C.error || '', running: !!job, step: job ? job.step : '', there, sameDisk: !!(a && b && a.dev === b.dev), free: there ? free(C.dir) : null, used: there && C.id ? weigh(home()) : 0, copies: there ? copies() : [] };
    },
    set(b) {
      if (job) throw new Error(t('a copy is being made: wait until it has finished'));
      const n = { ...C };
      if (b.dir !== undefined) n.dir = String(b.dir || '').trim() ? check(b.dir) : '';
      if (b.keep !== undefined) n.keep = Math.max(1, Math.min(60, Math.round(Number(b.keep)) || 7));
      if (b.files !== undefined) n.files = !!b.files;
      if (b.on !== undefined) n.on = !!b.on;
      if (n.on) check(n.dir);
      if (!n.id) n.id = crypto.randomBytes(3).toString('hex');
      if (n.dir !== C.dir) n.error = '';
      C = n; save();
    },
    run() { check(C.dir); if (!C.id) this.set({}); return go(); },
    async restore(id) {
      const [h, n, more] = String(id || '').split('/'); if (more !== undefined || !HOME.test(h) || !NAME.test(n || '')) throw new Error(t('not found'));
      if (job) throw new Error(t('a copy is being made: wait until it has finished'));
      const H = path.join(C.dir, h), f = path.join(H, n); if (!stat(f)) throw new Error(t('not found'));
      return migrate.stage(f, n, { conv: path.join(H, 'conversations'), filesDir: path.join(H, 'files') });
    },
  };
};
