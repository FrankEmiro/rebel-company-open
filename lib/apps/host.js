'use strict';
// One process for each app in use: it holds the app's database and starts child.js for every action. It is separate from Rebel Company
// so that a heavy query can be stopped without stopping everything else. Closes by itself when it is not used.
// SQLite does not follow Node's permissions (ATTACH, VACUUM INTO can touch any file): that is why the app never gets the database, only its answers.
process.removeAllListeners('warning');
const fs = require('fs'), path = require('path');
const { fork } = require('child_process');
const LIMIT = 20e3, V = Number(process.versions.node.split('.')[0]), CHILD = path.join(fs.realpathSync(__dirname), 'child.js');
const waits = new Map(); let n = 0;   // requests to Rebel Company (the web)
const up = (x) => new Promise((ok, no) => { waits.set(++n, [ok, no]); process.send({ ask: n, ...x }); });
const said = (t) => Object.assign(new Error(t), { said: true });
const kids = new Set();

function child(dir, req, db, extra = {}) {
  return new Promise((ok, no) => {
    const p = fork(CHILD, [], {
      cwd: dir, env: {}, stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
      execArgv: ['--no-warnings', '--max-old-space-size=128', V >= 24 ? '--permission' : '--experimental-permission', ...(V >= 24 ? ['--no-experimental-sqlite'] : []), `--allow-fs-read=${CHILD}`, `--allow-fs-read=${dir}${path.sep}`],
    });
    kids.add(p);
    let err = '', over = false, t = null, left = LIMIT, since = 0;
    const end = (f, x) => { if (over) return; over = true; clearTimeout(t); kids.delete(p); p.kill('SIGKILL'); f(x); };
    const go = () => { since = Date.now(); t = setTimeout(() => end(no, said('too_long')), Math.max(1, left)); };
    let out = 0;   // while the app waits for the web its own time stands still
    const pause = () => { if (!out++) { clearTimeout(t); left -= Date.now() - since; } }, resume = () => { if (!--out && !over) go(); };
    go();
    p.stderr.on('data', (d) => { err = (err + d).slice(-4000); }); p.stdout.resume();
    p.on('error', (e) => end(no, e));
    p.on('exit', () => end(no, new Error(err.trim().split('\n').filter((l) => /Error|error/.test(l)).slice(0, 2).join(' ') || err.trim().split('\n').slice(-2).join(' ') || 'stopped')));
    p.on('message', async (m) => {
      if (m.type === 'done') return end(ok, m.value);
      if (m.type === 'failed') return end(no, m.said ? said(m.text) : new Error(m.text));
      let r;
      try {
        if (m.type === 'sql') { r = { value: sql(db, m.how, m.text, m.values) }; if (m.how === 'run' && r.value.rows) extra.wrote = true; }
        else if (m.type === 'get') { pause(); try { r = { value: await up({ get: { url: m.url, headers: m.headers }, run: extra.run }) }; } finally { resume(); } }
        else if (m.type === 'send') { if (extra.sends.length >= 20) throw said('too_many_sends'); const id = require('crypto').randomBytes(6).toString('hex'); await up({ check: m.o, run: extra.run }); extra.sends.push({ id, ...m.o }); r = { value: { id } }; }
        else return;
      } catch (e) { r = { error: e.message, said: !!e.said }; }
      if (!over) try { p.send({ id: m.id, ...r }); } catch {}
    });
    p.send(req);
  });
}
// only the four operations on data get through
function sql(db, how, text, values = []) {
  const first = String(text).replace(/^(\s+|--[^\n]*\n|\/\*[\s\S]*?\*\/)+/, '').match(/^\w+/);
  if (!first || !/^(select|insert|update|delete|with)$/i.test(first[0])) throw new Error('this database command is not allowed: ' + String(text).slice(0, 40));
  const s = db.prepare(text), v = values.map((x) => (typeof x === 'boolean' ? Number(x) : x === undefined ? null : x));
  if (how === 'all') return s.all(...v);
  if (how === 'get') return s.all(...v)[0] || null;   // get() of Node 22.5 answers {} when there is no row
  const r = s.run(...v); return { id: Number(r.lastInsertRowid), rows: Number(r.changes) };
}
function open(file, tables) {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(file);
  try {
    db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=4000; PRAGMA foreign_keys=ON; PRAGMA max_page_count=65536');   // 256 MB at most
    let v = db.prepare('PRAGMA user_version').all()[0].user_version;
    for (; v < tables.length; v++) {   // every entry is a step: a new version adds one at the end, the data stay
      if (/\b(attach|detach|vacuum|pragma|load_extension|commit|rollback|begin|savepoint|virtual)\b/i.test(String(tables[v]).replace(/'[^']*'/g, ''))) throw said('bad_tables');
      db.exec('BEGIN'); try { db.exec(String(tables[v])); db.exec(`PRAGMA user_version=${v + 1}`); db.exec('COMMIT'); } catch (e) { try { db.exec('ROLLBACK'); } catch {} throw e; }
    }
    return db;
  } catch (e) { db.close(); throw e; }
}
const jobs = {
  card: (m) => child(m.dir, { type: 'card' }),
  tables: (m) => { open(m.db, m.tables).close(); return true; },
  copy: (m) => { const { DatabaseSync } = require('node:sqlite'); const db = new DatabaseSync(m.db); try { db.exec(`VACUUM INTO '${String(m.to).replace(/'/g, "''")}'`); } finally { db.close(); } return true; },
  async action(m) {
    const db = open(m.db, m.tables), sends = [], extra = { run: m.run, sends };
    try {
      db.exec('BEGIN IMMEDIATE');
      try { const value = await child(m.dir, { type: 'action', name: m.name, data: m.data, who: m.who, owner: m.owner, now: m.now }, db, extra); db.exec('COMMIT'); return { value, sends, wrote: !!extra.wrote }; }
      catch (e) { try { db.exec('ROLLBACK'); } catch {} throw e; }   // all or nothing
    } finally { db.close(); }
  },
};
let line = Promise.resolve();   // one at a time: two transactions in the same process would block each other
process.on('message', (m) => {
  if (m.answer) { const w = waits.get(m.answer); if (!w) return; waits.delete(m.answer); return m.error ? w[1](m.said ? said(m.error) : new Error(m.error)) : w[0](m.value); }
  line = line.then(async () => {
    process.send({ start: m.n });
    try { process.send({ n: m.n, value: await jobs[m.job](m) }); } catch (e) { process.send({ n: m.n, error: String((e && e.message) || e), said: !!(e && e.said) }); }
  });
});
process.on('disconnect', () => { for (const p of kids) p.kill('SIGKILL'); process.exit(0); });
