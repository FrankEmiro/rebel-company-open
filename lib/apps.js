'use strict';
// Apps: small tools with their own memory that the employees build and use (registers, queues, checks with fixed steps), and the owner can open.
//  data/apps/<id>/  code/ (app.js, GUIDE.md, page.html, page.js…), next/ (a version waiting for the owner), old/, data.db, meta.json
//  data/apps/apps.db  what the apps did, what they asked to the web, what waits for the owner's yes
// An app never touches the disk, the keys or the web by itself: lib/apps/host.js runs it closed in, and what it needs from the web is asked here.
//  - only the sites the owner approved, only https, never an address of this computer or of the home network
//  - the keys stay in the Vault: they are added here and hidden from the answers
//  - reading is free on the approved sites; everything else (publishing, sending, spending) waits for the owner
const fs = require('fs'), path = require('path'), https = require('https'), dns = require('dns'), net = require('net'), zlib = require('zlib'), crypto = require('crypto');
const { fork } = require('child_process');
const { DatabaseSync } = require('node:sqlite');

const ID = /^[a-z][a-z0-9-]{1,39}$/, SITE = /^(?=.{4,120}$)([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z]$/, FILE = /^[A-Za-z0-9][A-Za-z0-9._-]*\.(js|json|md|html|css)$/;
const BUILT_IN = new Set(['list', 'guide', 'new', 'try', 'submit', 'copy', 'page', 'help']);
const MAX_ANSWER = 2e6, READS_HOUR = 300, AUTO_HOUR = 60, IDLE = 60e3, STUCK = 30e3;
const two = (n) => String(n).padStart(2, '0');
const stamp = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`;
const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

// an address that belongs to the internet, not to this computer or to a private network
function publicIp(ip) {
  const v4 = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip); if (v4) ip = v4[1];
  if (net.isIPv4(ip)) {
    const [a, b, c] = ip.split('.').map(Number);
    return !(a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b < 128) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b < 32) || (a === 192 && b === 168) || (a === 192 && b === 0 && c < 3) || (a === 198 && (b === 18 || b === 19)));
  }
  return /^[23]/i.test(ip) && !/^(2002|2001:0{0,3}:|2001:db8|64:ff9b)/i.test(ip);   // only global addresses, without the ones that carry an IPv4 inside
}
const lookup = (host, o, cb) => dns.lookup(host, { all: true, verbatim: false }, (e, list) => {
  if (e) return cb(e);
  if (!list.length || list.some((x) => !publicIp(x.address))) return cb(new Error('private address'));
  return o && o.all ? cb(null, list) : cb(null, list[0].address, list[0].family);
});
function httpsCall({ method, url, headers, body }) {   // one request, no redirects
  return new Promise((ok, no) => {
    const q = https.request(url, { method, headers, lookup, timeout: 20e3 }, (r) => {
      const enc = String(r.headers['content-encoding'] || ''), z = enc === 'gzip' ? zlib.createGunzip() : enc === 'br' ? zlib.createBrotliDecompress() : enc === 'deflate' ? zlib.createInflate() : null, s = z ? r.pipe(z) : r, parts = []; let n = 0;
      s.on('data', (d) => { n += d.length; if (n > MAX_ANSWER) { q.destroy(); no(new Error('answer too big')); } else parts.push(d); });
      s.on('end', () => ok({ status: r.statusCode, headers: r.headers, text: Buffer.concat(parts).toString('utf8') })); s.on('error', no); r.on('error', no);
    });
    const all = setTimeout(() => q.destroy(new Error('timeout')), 40e3); q.on('close', () => clearTimeout(all));
    q.on('timeout', () => q.destroy(new Error('timeout'))); q.on('error', no); q.end(body);
  });
}

module.exports = function makeApps({ DATA, t, vault, notify, notifRead, gemit, offices, log = () => {}, call = httpsCall }) {
  const DIR = path.join(DATA, 'apps'), HOST = path.join(__dirname, 'apps', 'host.js');
  fs.mkdirSync(DIR, { recursive: true });
  const root = fs.realpathSync(DIR), at = (id, ...x) => path.join(root, id, ...x);
  const db = new DatabaseSync(path.join(root, 'apps.db'));
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS runs(id INTEGER PRIMARY KEY, ts TEXT, app TEXT, action TEXT, who TEXT, ok INTEGER, ms INTEGER, error TEXT, office TEXT);
    CREATE TABLE IF NOT EXISTS web(id INTEGER PRIMARY KEY, ts TEXT, app TEXT, action TEXT, who TEXT, method TEXT, url TEXT, status INTEGER, size INTEGER, how TEXT, error TEXT);
    CREATE TABLE IF NOT EXISTS asks(id TEXT PRIMARY KEY, ts TEXT, app TEXT, action TEXT, who TEXT, req TEXT, state TEXT DEFAULT 'waiting', status INTEGER, note TEXT, done_at TEXT);
    CREATE INDEX IF NOT EXISTS web_ts ON web(app, ts); CREATE INDEX IF NOT EXISTS runs_ts ON runs(app, ts);`);
  // a request that was leaving when the app was closed: nobody knows if it arrived, so it is never sent again by itself
  db.prepare("UPDATE asks SET state='unknown', done_at=? WHERE state='sending'").run(new Date().toISOString());
  const old = new Date(Date.now() - 90 * 864e5).toISOString(); for (const x of ['runs', 'web']) db.prepare(`DELETE FROM ${x} WHERE ts<?`).run(old);
  const fail = (m, code = 400) => Object.assign(new Error(m), { code });
  const words = { too_long: () => t('the action took more than 20 seconds and was stopped'), bad_tables: () => t('the tables of the app contain commands that are not allowed'), too_many_sends: () => t('too many requests to send in one action (20 at most)') };

  // ---- the process of an app: started when needed, closed after a minute without work, stopped if it hangs
  const hosts = new Map();
  function host(id) {
    let h = hosts.get(id); if (h) return h;
    const env = {}; for (const k of ['SystemRoot', 'SystemDrive', 'TEMP', 'TMP', 'windir']) if (process.env[k]) env[k] = process.env[k];   // Windows does not start a program without these
    const p = fork(HOST, [], { env, stdio: ['ignore', 'ignore', 'pipe', 'ipc'], execArgv: Number(process.versions.node.split('.')[0]) >= 24 ? ['--no-warnings'] : ['--no-warnings', '--experimental-sqlite'] });
    h = { p, n: 0, jobs: new Map(), idle: null, dead: null, web: 0 }; hosts.set(id, h);
    let err = ''; p.stderr.on('data', (d) => { err = (err + d).slice(-2000); });
    const gone = () => { if (hosts.get(id) === h) hosts.delete(id); clearTimeout(h.idle); clearTimeout(h.dead); for (const j of h.jobs.values()) j.no(fail(h.killed ? words.too_long() : t('the app stopped: {error}', { error: err.trim().split('\n').slice(-2).join(' ') || '?' }), 500)); h.jobs.clear(); };
    p.on('exit', gone); p.on('error', gone);
    h.watch = () => { clearTimeout(h.dead); if (h.jobs.size && !h.web) h.dead = setTimeout(() => { h.killed = true; p.kill('SIGKILL'); }, STUCK); };   // a query that never ends cannot be stopped in any other way
    p.on('message', async (m) => {
      if (m.start) return h.watch();
      if (m.ask) {
        h.web++; clearTimeout(h.dead); let r;
        try { const run = runs.get(m.run); if (!run) throw new Error('closed'); r = { value: m.get ? await read(run, m.get) : checkSend(run, m.check) }; } catch (e) { r = { error: e.message, said: true }; }
        h.web--; h.watch(); try { p.send({ answer: m.ask, ...r }); } catch {}
        return;
      }
      const j = h.jobs.get(m.n); if (!j) return; h.jobs.delete(m.n); h.watch();
      if (!h.jobs.size) { clearTimeout(h.idle); h.idle = setTimeout(() => { if (!h.jobs.size) p.kill(); }, IDLE); h.idle.unref(); }
      if (m.error !== undefined) j.no(fail(words[m.error] ? words[m.error]() : m.said ? m.error : t('error in the app: {error}', { error: m.error }), m.said ? 400 : 500)); else j.ok(m.value);
    });
    return h;
  }
  const work = (id, x) => new Promise((ok, no) => { const h = host(id), n = ++h.n; clearTimeout(h.idle); h.jobs.set(n, { ok, no }); if (h.jobs.size === 1) h.watch(); try { h.p.send({ n, ...x }); } catch (e) { h.jobs.delete(n); no(e); } });
  const stop = (id) => { const h = hosts.get(id); if (h) { hosts.delete(id); h.p.kill('SIGKILL'); } };

  // ---- what an app says about itself, checked once for every version
  const cards = new Map();
  async function card(dir, id) {
    const f = path.join(dir, 'app.js'); let m; try { m = fs.statSync(f).mtimeMs; } catch { throw fail(t('the file app.js is missing')); }
    const c = cards.get(dir); if (c && c.m === m) return c.s;
    const s = work(id, { job: 'card', dir }).then(checkCard); cards.set(dir, { m, s }); s.catch(() => cards.delete(dir)); return s;
  }
  function checkCard(c) {
    const bad = (x) => { throw fail(t('app.js: {x}', { x })); };
    if (!c || typeof c !== 'object') bad(t('it must export an object'));
    for (const k of ['name', 'what']) if (typeof c[k] !== 'string' || !c[k].trim()) bad(t('"{k}" is missing', { k }));
    c.name = c.name.trim().slice(0, 40); c.what = c.what.trim().slice(0, 160); c.version = String(c.version || 1).slice(0, 20);
    c.tables = c.tables === undefined ? [] : c.tables; if (!Array.isArray(c.tables) || c.tables.some((x) => typeof x !== 'string')) bad(t('"tables" must be a list of texts'));
    c.actions = obj(c.actions); if (!Object.keys(c.actions).length) bad(t('there are no actions'));
    for (const [n, a] of Object.entries(c.actions)) {
      if (!/^[a-z][a-z0-9_-]{0,29}$/.test(n) || BUILT_IN.has(n)) bad(t('the name of the action "{n}" is not valid (small letters, numbers, - and _; reserved: {list})', { n, list: [...BUILT_IN].join(', ') }));
      if (!a || !a.runs) bad(t('the action "{n}" has no run()', { n })); if (typeof a.what !== 'string' || !a.what) bad(t('the action "{n}" does not say what it does ("what")', { n }));
      a.data = obj(a.data);
      for (const [k, d] of Object.entries(a.data)) { if (!/^[a-z][a-z0-9_-]{0,29}$/i.test(k) || /-file$/.test(k) || k === 'as-owner' || k === 'web-file' || k === 'reset') bad(t('the name "{k}" is reserved or not valid', { k })); if (!d || typeof d.what !== 'string') bad(t('{n} --{k}: "what" is missing', { n, k })); if (d.type !== undefined && !Array.isArray(d.type) && !['text', 'number', 'money', 'date', 'yes', 'link'].includes(d.type)) bad(t('{n} --{k}: unknown type', { n, k })); }
    }
    const w = obj(c.web), sites = [...new Set((Array.isArray(w.sites) ? w.sites : []).map((x) => String(x).toLowerCase()))].sort(), keys = {};
    for (const s of sites) if (!SITE.test(s) || /\.(local|localhost|internal|lan|home|test|invalid|example|onion)$/.test(s)) bad(t('"{s}" is not a site: write only the name, like api.example.com', { s }));
    for (const [k, x] of Object.entries(obj(w.keys))) {
      const y = obj(x), out = { site: String(y.site || '').toLowerCase() };
      if (!vault.NAME_RE.test(k)) bad(t('the name of the key "{k}" is not valid', { k })); if (!sites.includes(out.site)) bad(t('the key {k} needs its site, one of "sites"', { k }));
      if (y.query) { if (!/^[\w.-]{1,40}$/.test(y.query)) bad(t('the key {k}: "query" is not valid', { k })); out.query = String(y.query); }
      else { out.header = String(y.header || 'Authorization'); if (!/^[A-Za-z][A-Za-z0-9-]{0,60}$/.test(out.header) || /^(host|content-length|transfer-encoding|connection)$/i.test(out.header)) bad(t('the key {k}: "header" is not valid', { k })); out.prefix = String(y.prefix === undefined ? (/^authorization$/i.test(out.header) ? 'Bearer ' : '') : y.prefix).replace(/[^\x20-\x7e]/g, '').slice(0, 40); }
      keys[k] = out;
    }
    c.web = { sites, keys }; return c;
  }

  // ---- the register of the apps
  const readMeta = (id) => { try { return JSON.parse(fs.readFileSync(at(id, 'meta.json'), 'utf8')); } catch { return null; } };
  const saveMeta = (id, m) => { const f = at(id, 'meta.json'); fs.writeFileSync(f + '.tmp', JSON.stringify(m, null, 1)); fs.renameSync(f + '.tmp', f); gemit('apps', { app: id }); };
  const ids = () => fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory() && ID.test(d.name) && fs.existsSync(at(d.name, 'meta.json'))).map((d) => d.name).sort();
  const orphan = (m) => !offices().has(m.office);   // its office was deleted: the owner still sees it everywhere, nobody else uses it
  const mine = (m, oid) => m.office === oid || !!m.everyone;
  const live = (id) => fs.existsSync(at(id, 'code', 'app.js'));
  function get(id, oid) { const m = ID.test(String(id)) && readMeta(id); if (!m || (oid && !mine(m, oid))) throw fail(t('there is no app "{id}": see the list with "app list"', { id }), 404); return m; }
  const ready = (id, m) => { if (!live(id)) throw fail(t('the app "{id}" waits for the owner: it can be used after their yes', { id }), 409); if (!m.on) throw fail(t('the app "{id}" was turned off by the owner', { id }), 409); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const allowed = (m, c) => ({ sites: c.web.sites.filter((s) => (m.sites || []).includes(s)), keys: Object.fromEntries(Object.entries(c.web.keys).filter(([k, v]) => same((m.keys || {})[k], v))) });
  const missingIn = (m, c) => { const a = allowed(m, c); return { sites: c.web.sites.filter((s) => !a.sites.includes(s)), keys: Object.keys(c.web.keys).filter((k) => !a.keys[k]) }; };
  const row = (sql, ...a) => db.prepare(sql).all(...a)[0];   // not get(): in Node 22.5 it answers {} when there is no row
  const count = (sql, ...a) => row(sql, ...a).c;
  const hourAgo = () => new Date(Date.now() - 36e5).toISOString();

  // ---- values written by an agent or typed in a page: the same checks for every app
  function when(x, k, now) {
    const s = String(x).trim(); let m;
    if (/^(now|adesso)$/i.test(s)) return now;
    if ((m = s.match(/^\+(\d{1,4})(h|d|g)$/i))) { const d = new Date(now.replace(' ', 'T')); if (/h/i.test(m[2])) d.setHours(d.getHours() + Number(m[1])); else d.setDate(d.getDate() + Number(m[1])); return stamp(d); }
    if ((m = s.match(/^(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d):(\d\d))?$/))) { const d = new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 9), +(m[5] || 0)); if (d.getMonth() === m[2] - 1 && d.getDate() === +m[3]) return stamp(d); }
    throw fail(t('--{k}: date not understood "{x}". Examples: "2026-12-28 15:00", now, +12h, +3d', { k, x: s.slice(0, 40) }));
  }
  function clean(a, data, name, now) {
    const out = {}, S = a.data; data = obj(data);
    for (const k of Object.keys(data)) if (!own(S, k)) throw fail(t('--{k} does not exist for "{name}". You can use: {list}', { k, name, list: Object.keys(S).map((x) => '--' + x).join(' ') || '-' }));
    for (const [k, s] of Object.entries(S)) {
      let x = data[k];
      if (x === '' && s.clear) { out[k] = ''; continue; }
      if (x === undefined || x === null || x === '') { if (s.need) throw fail(t('--{k} is missing ({what})', { k, what: s.what })); continue; }
      if (typeof x === 'object') throw fail(t('--{k} must be a simple value', { k }));
      if (s.type === 'number') { if (/^\d{1,3}(\.\d{3})+$/.test(x)) throw fail(t('--{k}: "{x}" can be read in two ways, write it without dots ({y})', { k, x, y: String(x).replace(/\./g, '') })); const y = Number(String(x).replace(',', '.')); if (!Number.isFinite(y)) throw fail(t('--{k} must be a number', { k })); x = y; }
      else if (s.type === 'money') {   // 4990 | 4.990 | 4.990,50 | 4990.50 → whole cents
        const e = String(x).replace(/€|\$|euro|eur|usd|\s/gi, ''), n = /^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(e) ? e.replace(/\./g, '').replace(',', '.') : /^\d+\.\d{1,2}$/.test(e) ? e : NaN;
        x = Math.round(Number(n) * 100); if (!Number.isSafeInteger(x)) throw fail(t('--{k}: amount not understood. Examples: 4990 | 4.990 | 4.990,50', { k }));
      } else if (s.type === 'date') x = when(x, k, now);
      else if (s.type === 'yes') x = !(x === false || /^(no|false|0)$/i.test(x));
      else if (s.type === 'link') { x = String(x).trim(); if (!/^https?:\/\/\S+$/i.test(x)) throw fail(t('--{k} must be an address that starts with https://', { k })); }
      else if (Array.isArray(s.type)) { if (!s.type.includes(x)) throw fail(t('--{k}: choose one of {list}', { k, list: s.type.join(' | ') })); }
      else x = String(x === true ? '' : x).trim().slice(0, 200000);
      out[k] = x;
    }
    return out;
  }

  // ---- running an action
  const runs = new Map(); let runN = 0;
  async function action(id, name, data, { who, office = '', owner = false, inner = null, test = null, out = {} }) {
    const m = test ? test.meta : get(id), dir = test ? test.dir : at(id, 'code'), key = test ? test.key : id, now = stamp(new Date());
    if (!test && !inner) ready(id, m);
    const c = await card(dir, key), a = own(c.actions, name) && c.actions[name], usable = Object.keys(c.actions).filter((k) => !c.actions[k].owner && !c.actions[k].inner);
    if (!a || (a.inner && !inner)) throw fail(t('"{name}" does not exist. Actions: {list}', { name, list: usable.join(', ') || '-' }), 404);
    if (a.owner && !owner && !inner) throw fail(t('only the owner can do "{name}", from the page of the app', { name }), 403);
    const good = inner || clean(a, data, name, now), run = `r${++runN}`, t0 = Date.now(), R = { id, card: c, meta: m, who, name, test, reads: 0 };
    runs.set(run, R);
    let r, err = '';
    try { r = await work(key, { job: 'action', dir, db: test ? test.db : at(id, 'data.db'), tables: c.tables, name, data: good, who, owner, now, run }); }
    catch (e) { err = e.message; throw e; }
    finally { runs.delete(run); if (!test) { db.prepare('INSERT INTO runs(ts,app,action,who,ok,ms,error,office) VALUES(?,?,?,?,?,?,?,?)').run(new Date().toISOString(), id, name, who, err ? 0 : 1, Date.now() - t0, vault.redact(err).slice(0, 400), office); if ((r && r.wrote) || office) gemit('apps', { app: id, data: !!(r && r.wrote), used: true, who }); } }
    if (test) { test.sends = r.sends; return r.value; }
    out.sends = r.sends.length; for (const s of r.sends) keep(id, m, name, who, s);
    return r.value;
  }
  const text = (v) => (typeof v === 'string' ? v : v && typeof v.text === 'string' ? v.text : JSON.stringify(v, null, 1));

  // ---- the web
  function target(R, url, trying) {
    let u; try { u = new URL(String(url)); } catch { throw fail(t('this is not an address: {url}', { url: String(url).slice(0, 80) })); }
    if (u.protocol !== 'https:' || (u.port && u.port !== '443') || u.username || u.password) throw fail(t('only https addresses are allowed'));
    const h = u.hostname.toLowerCase();
    if (!R.card.web.sites.includes(h)) throw fail(t('the app did not declare the site {h}: add it to web.sites in app.js', { h }));
    if (!trying && !allowed(R.meta, R.card).sites.includes(h)) throw fail(R.test ? t('the owner has not approved the site {h} yet: in a trial write the answers of the site in a file and use --web-file (see app guide)', { h }) : t('the owner has not approved the site {h} yet', { h }));
    u.hash = ''; return u;
  }
  function plainHeaders(R, h) {
    const out = {}, taken = new Set(Object.values(R.card.web.keys).map((k) => String(k.header || '').toLowerCase()));
    for (const [k, v] of Object.entries(obj(h)).slice(0, 20)) { const l = k.toLowerCase(); if (!/^[a-z][a-z0-9-]{0,60}$/.test(l) || /^(host|connection|content-length|transfer-encoding|upgrade|proxy-.*|cookie|accept-encoding)$/.test(l) || taken.has(l)) throw fail(t('the header "{k}" cannot be set by the app', { k })); const s = String(v); if (s.length > 2000 || /[^\x20-\x7e]/.test(s)) throw fail(t('the header "{k}" is not valid', { k })); out[l] = s; }
    return out;
  }
  async function go(R, method, u, headers, body) {   // adds the keys of that site; what comes back never contains them
    const used = [], ok = allowed(R.meta, R.card), url = new URL(u), H = { 'user-agent': 'RebelCompany-App', accept: '*/*', 'accept-encoding': 'gzip', ...headers };
    for (const [k, x] of Object.entries(R.card.web.keys)) if (x.site === url.hostname) {
      if (!ok.keys[k]) throw fail(t('the owner has not approved the use of the key {k} yet', { k }));
      let v = null; try { v = vault.get(k); } catch {} if (!v) throw fail(t('the key {k} is not in the Vault: the owner has to add it', { k }));
      v = v.trim(); used.push([k, v]); if (x.query) url.searchParams.set(x.query, v); else H[x.header.toLowerCase()] = x.prefix + v;
    }
    const forms = used.flatMap(([k, v]) => [v, encodeURIComponent(v), JSON.stringify(v).slice(1, -1), Buffer.from(v).toString('base64')].filter((y) => y.length > 3).map((y) => [k, y]));
    const hide = (s) => { s = String(s); for (const [k, v] of forms) s = s.split(v).join(`[${k}]`); return vault.redact(s); };
    if (body !== undefined) H['content-length'] = Buffer.byteLength(body);
    try {
      const r = await call({ method, url: url.href, headers: H, body });
      const hs = {}; for (const [k, v] of Object.entries(r.headers || {})) if (/^(content-type|link|etag|last-modified|date|retry-after|x-.*|ratelimit.*)$/i.test(k)) hs[k.toLowerCase()] = hide(Array.isArray(v) ? v.join(', ') : v);
      return { status: r.status, ok: r.status >= 200 && r.status < 300, headers: hs, text: hide(r.text), location: r.headers && r.headers.location ? hide(r.headers.location) : '' };
    } catch (e) { throw fail(t('the site {h} did not answer: {error}', { h: url.hostname, error: hide(e.message) }), 502); }
  }
  const note = (R, method, u, x) => db.prepare('INSERT INTO web(ts,app,action,who,method,url,status,size,how,error) VALUES(?,?,?,?,?,?,?,?,?,?)').run(new Date().toISOString(), R.id, R.name, R.who, method, vault.redact(String(u)).slice(0, 500), x.status || null, x.text ? x.text.length : 0, x.how || '', vault.redact(x.error || '').slice(0, 300));
  const fake = (R, u) => { const f = obj(R.test.web), k = Object.keys(f).find((y) => y === String(u)) || Object.keys(f).find((y) => y.endsWith('*') && String(u).startsWith(y.slice(0, -1))); if (!k) return null; const x = obj(f[k]), s = Number(x.status) || 200; return { status: s, ok: s >= 200 && s < 300, headers: {}, text: x.json !== undefined ? JSON.stringify(x.json) : String(x.text || '') }; };
  async function read(R, { url, headers }) {
    if (++R.reads > 20) throw fail(t('too many requests in one action (20 at most)'));
    if (R.test) { const f = fake(R, url); if (f) return f; }
    if (!R.test && count('SELECT COUNT(*) c FROM web WHERE app=? AND ts>? AND method=?', R.id, hourAgo(), 'GET') >= READS_HOUR) throw fail(t('the app asked the web too many times in the last hour: try later'));
    const h = plainHeaders(R, headers); let u = target(R, url);
    for (let i = 0; ; i++) {
      let r; try { r = await go(R, 'GET', u.href, h); } catch (e) { if (!R.test) note(R, 'GET', u, { error: e.message }); throw e; }
      if (!R.test) note(R, 'GET', u, r);
      if (![301, 302, 303, 307, 308].includes(r.status) || !r.location) { delete r.location; return r; }
      if (i >= 4) throw fail(t('the site keeps sending elsewhere'));
      u = target(R, new URL(r.location, u).href);   // also where it sends must be an approved site
    }
  }
  function sendParts(R, o) {
    o = obj(o); const method = String(o.method || 'POST').toUpperCase(); if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) throw fail(t('to read use web.get, to send use POST, PUT, PATCH or DELETE'));
    const u = target(R, o.url, !!R.test), h = plainHeaders(R, o.headers), what = String(o.what || '').trim().slice(0, 300); if (!what) throw fail(t('web.send needs "what": the words the owner will read before saying yes'));
    const body = o.json !== undefined ? JSON.stringify(o.json) : o.text !== undefined ? String(o.text) : undefined; if (body && body.length > 5e5) throw fail(t('the text to send is too long'));
    if (body !== undefined && !h['content-type']) h['content-type'] = o.json !== undefined ? 'application/json' : 'text/plain; charset=utf-8';
    if (o.then !== undefined && !(own(R.card.actions, o.then) && R.card.actions[o.then].inner)) throw fail(t('"then" must be an action with inner: true'));
    return { method, url: u.href, headers: h, body, what, then: o.then || '', data: o.data === undefined ? null : o.data };
  }
  function checkSend(R, o) { sendParts(R, o); return true; }
  const place = (q) => { const u = new URL(q.url); return `${q.method} ${u.origin}${u.pathname}`; };
  function keep(id, m, name, who, s) {   // the action ended well: what it wants to send is kept, and leaves only with the owner's yes
    const R = { id, meta: m, card: null, who, name };
    card(at(id, 'code'), id).then((c) => {
      R.card = c; const q = sendParts(R, s);
      db.prepare('INSERT INTO asks(id,ts,app,action,who,req) VALUES(?,?,?,?,?,?)').run(s.id, new Date().toISOString(), id, name, who, JSON.stringify(q));
      const auto = (m.always || []).includes(place(q)) && count("SELECT COUNT(*) c FROM web WHERE app=? AND ts>? AND how='always'", id, hourAgo()) < AUTO_HOUR;
      if (auto) return deliver(s.id, 'always');
      tell(id); gemit('apps', { app: id });
    }).catch((e) => log(`[apps] ${id}: ${e.message}`));
  }
  const noKey = (c, q) => { const h = new URL(q.url).hostname; return Object.entries(c.web.keys).filter(([, x]) => x.site === h).map(([k]) => k).find((k) => { try { return !vault.get(k); } catch { return true; } }); };
  async function deliver(ask, how) {
    const x = row("UPDATE asks SET state='sending' WHERE id=? AND state='waiting' RETURNING *", ask); if (!x) throw fail(t('already decided'), 409);
    const q = JSON.parse(x.req), R = { id: x.app, meta: get(x.app), card: null, who: x.who, name: x.action }; let r;
    try { R.card = await card(at(x.app, 'code'), x.app); ready(x.app, R.meta); r = await go(R, q.method, target(R, q.url).href, q.headers, q.body); note(R, q.method, q.url, { ...r, how }); }
    catch (e) { r = { status: 0, ok: false, text: '', error: e.message }; note(R, q.method, q.url, { error: e.message, how }); }
    db.prepare('UPDATE asks SET state=?, status=?, note=?, done_at=? WHERE id=?').run(r.ok ? 'sent' : 'failed', r.status, vault.redact(r.error || (r.ok ? '' : r.text)).slice(0, 400), new Date().toISOString(), ask);
    await after(x, q, r); return r;
  }
  async function after(x, q, r) {   // the app is told how it went
    let json; try { json = JSON.parse(r.text); } catch {}
    if (q.then) try { await action(x.app, q.then, null, { who: x.who, inner: { ask: x.id, data: q.data, sent: !!r.ok, refused: !!r.refused, status: r.status || 0, text: String(r.text || '').slice(0, 2e5), json, error: r.error || '', note: r.note || '' } }); } catch (e) { log(`[apps] ${x.app} ${q.then}: ${e.message}`); }
    tell(x.app); gemit('apps', { app: x.app });
  }

  // ---- what waits for the owner
  const waiting = (id) => db.prepare("SELECT * FROM asks WHERE app=? AND state='waiting' ORDER BY ts").all(id).map((x) => { const q = JSON.parse(x.req); return { id: x.id, ts: x.ts, who: x.who, action: x.action, what: q.what, method: q.method, url: q.url, body: q.body || '', place: place(q) }; });
  function tell(id) {   // the bell: one entry for each app, gone when nothing waits
    const m = readMeta(id), key = `app:${id}`, n = m ? waiting(id).length : 0; if (!m || (!n && !m.pending)) return notifRead((x) => x.key === key);
    notify({ kind: 'decide', type: 'app', app: id, office: orphan(m) ? '' : m.office, key, title: m.pending ? (m.pending.first ? t('{who} built an app for you to try: {name}', { who: m.pending.by, name: m.name }) : t('The app {name} asks for new permissions', { name: m.name })) : n === 1 ? t('The app {name} asks to send something', { name: m.name }) : t('The app {name} asks to send {n} things', { name: m.name, n }), body: m.pending ? m.pending.why : waiting(id)[0].what });
  }

  // ---- building: an employee works in a folder of their own, tries it with test data, then hands it in
  function take(from, to) {   // copies only the files an app can have
    let list; try { list = fs.readdirSync(from, { withFileTypes: true }); } catch { throw fail(t('the folder does not exist: {root}', { root: from })); }
    const fs_ = list.filter((d) => d.isFile() && FILE.test(d.name)).map((d) => d.name); let size = 0;
    if (!fs_.includes('app.js') || !fs_.includes('GUIDE.md')) throw fail(t('the folder of the app needs app.js and GUIDE.md: {root}', { root: from }));
    if (fs_.length > 30) throw fail(t('too many files: an app has at most 30'));
    for (const f of fs_) size += fs.statSync(path.join(from, f)).size; if (size > 1e6) throw fail(t('the app is too big: 1 MB at most'));
    fs.rmSync(to, { recursive: true, force: true }); fs.mkdirSync(to, { recursive: true });
    for (const f of fs_) fs.writeFileSync(path.join(to, f), fs.readFileSync(path.join(from, f)));
    return fs_;
  }
  const idOf = (dir) => { const id = path.basename(path.resolve(dir)); if (!ID.test(id) || BUILT_IN.has(id)) throw fail(t('the name of the folder is the name of the app: small letters, numbers and - ("{id}" is not valid)', { id })); return id; };
  async function submit(oid, who, dir, why) {
    const id = idOf(dir), was = readMeta(id); if (was && was.office !== oid) throw fail(t('the name "{id}" is already used by an app of another office', { id }), 409);
    fs.mkdirSync(at(id), { recursive: true }); const next = at(id, 'next'), had = !!was;
    let c, m;
    try {
      take(dir, next); cards.delete(next); c = await card(next, id);
      if (fs.existsSync(at(id, 'data.db'))) {   // the new tables are tried on a copy of the real data first
        const f = at(id, 'check.db'); for (const x of ['', '-wal', '-shm']) fs.rmSync(f + x, { force: true });
        try { await work(id, { job: 'copy', db: at(id, 'data.db'), to: f }); await work(id, { job: 'tables', db: f, tables: c.tables }); } finally { for (const x of ['', '-wal', '-shm']) fs.rmSync(f + x, { force: true }); }
      } else { const f = at(id, 'check.db'); try { await work(id, { job: 'tables', db: f, tables: c.tables }); } finally { for (const x of ['', '-wal', '-shm']) fs.rmSync(f + x, { force: true }); } }
      m = readMeta(id) || { id, office: oid, by: who, created: new Date().toISOString(), on: true, everyone: false, sites: [], keys: {}, always: [] };
      const first = !live(id), miss = missingIn(m, c); let freed = [];
      if (!first) { const o = await card(at(id, 'code'), id); freed = Object.keys(c.actions).filter((k) => own(o.actions, k) && o.actions[k].owner && !c.actions[k].owner); }
      if (first) { m.name = c.name; m.what = c.what; }
      if (first || miss.sites.length || miss.keys.length || freed.length) {
        m.pending = { first, by: who, why: String(why || '').slice(0, 600), ts: new Date().toISOString(), name: c.name, what: c.what, version: c.version, sites: c.web.sites, keys: Object.entries(c.web.keys).map(([k, x]) => ({ name: k, site: x.site })), newSites: miss.sites, newKeys: miss.keys, freed, actions: Object.entries(c.actions).filter(([, a]) => !a.inner).map(([n, a]) => ({ n, what: a.what, owner: !!a.owner })) };
        saveMeta(id, m); tell(id);
        return t(first ? 'Handed in. The owner sees "{name}" in the Apps tab: it can be used after their yes.' : 'Handed in. The new version of "{name}" asks for something new, so it waits for the owner. Until then the previous one keeps working.', { name: c.name });
      }
    } catch (e) { if (!had && !live(id)) { stop(id); fs.rmSync(at(id), { recursive: true, force: true }); } throw e; }
    delete m.pending; await install(id, m, c); tell(id);
    notify({ kind: 'news', type: 'app', app: id, office: oid, key: `appnew:${id}`, title: t('{who} updated the app {name}', { who, name: c.name }), body: String(why || '') });
    return t('Done: "{name}" version {v} is in use. Data kept.', { name: c.name, v: c.version });
  }
  async function install(id, m, c) {
    const code = at(id, 'code'); await work(id, { job: 'tables', db: at(id, 'data.db'), tables: c.tables });
    if (fs.existsSync(code)) { const o = at(id, 'old'); fs.mkdirSync(o, { recursive: true }); fs.renameSync(code, path.join(o, `${Date.now()}`)); for (const x of fs.readdirSync(o).sort().slice(0, -5)) fs.rmSync(path.join(o, x), { recursive: true, force: true }); }
    fs.renameSync(at(id, 'next'), code); cards.delete(code); cards.delete(at(id, 'next'));
    m.name = c.name; m.what = c.what; m.version = c.version; m.updated = new Date().toISOString(); m.page = fs.existsSync(path.join(code, 'page.html')); saveMeta(id, m);
  }
  // a trial: separate data, nothing leaves, the owner's actions are allowed because nothing is real
  const trials = new Map();
  async function trial(oid, who, dir, name, data, o = {}) {
    const id = idOf(dir), was = readMeta(id), base = path.join(root, '.try', `${oid}-${id}`.replace(/[^\w-]/g, '_')), key = `try:${oid}:${id}`, T = { key, dir: path.join(base, 'code'), db: path.join(base, 'data.db'), web: o.web, meta: was && was.office === oid ? was : { sites: [], keys: {} } };
    if (o.reset) { stop(key); fs.rmSync(base, { recursive: true, force: true }); if (!name) return t('Trial data emptied.'); }
    take(dir, T.dir); cards.delete(T.dir);
    if (!name) return guide(T.dir, await card(T.dir, key), id, `app try "${dir}"`);
    if (name === 'page') { await card(T.dir, key); if (!fs.existsSync(path.join(T.dir, 'page.html'))) throw fail(t('this app has no page.html')); const k = [...trials].find(([, v]) => v.key === key), tk = k ? k[0] : crypto.randomBytes(12).toString('hex'); trials.set(tk, { ...T, id, who }); return { try: tk }; }
    const v = await action(id, name, data, { who: o.owner ? 'owner' : who, owner: !!o.owner, test: T });
    return text(v) + await fakeSends(id, T, who);
  }
  async function fakeSends(id, T, who) {   // in a trial nothing leaves: it shows what would leave and goes on with the answer given in the file
    let out = ''; const c = await card(T.dir, T.key);
    for (const s of T.sends || []) {
      const q = sendParts({ id, card: c, meta: T.meta, test: T }, s), r = fake({ test: T }, q.url) || { status: 200, ok: true, text: '{}' };
      out += `\n\n${t('TRIAL: the owner would be asked: {what}', { what: q.what })}\n${q.method} ${q.url}\n${(q.body || '').slice(0, 600)}`;
      if (q.then) { let json; try { json = JSON.parse(r.text); } catch {} out += `\n→ ${q.then}: ${text(await action(id, q.then, null, { who, inner: { ask: s.id, data: q.data, sent: r.ok, refused: false, status: r.status, text: r.text, json, error: '', note: '' }, test: T }))}`; }
    }
    return out;
  }

  // ---- texts for the agents
  function guide(dir, c, id, how) {
    const cmd = how || `app ${id}`, r = [`${c.name}: ${c.what}`, '', fs.readFileSync(path.join(dir, 'GUIDE.md'), 'utf8').trim(), '', t('ACTIONS (node …/office.js {cmd} ACTION --something "value")', { cmd })];
    for (const [n, a] of Object.entries(c.actions)) if (!a.owner && !a.inner) {
      r.push(`  ${n}: ${a.what}`);
      for (const [k, d] of Object.entries(a.data)) r.push(`      --${k}${d.need ? ' ' + t('(needed)') : ''}  ${d.what}${Array.isArray(d.type) ? ': ' + d.type.join(' | ') : d.type === 'date' ? ' ' + t('(date, now, +12h, +3d)') : ''}`);
    }
    const o = Object.keys(c.actions).filter((k) => c.actions[k].owner); if (o.length) r.push('', t('Only the owner, from the page: {list}', { list: o.join(', ') }));
    r.push('', t('Long texts: write them in a file and use --name-file "/path/file.txt" (for any value). If a text starts with -- write --name="--like this".'));
    return r.join('\n');
  }
  const example = () => { const d = path.join(__dirname, 'apps', 'example'); return Object.fromEntries(fs.readdirSync(d).filter((f) => FILE.test(f)).map((f) => [f, fs.readFileSync(path.join(d, f), 'utf8')])); };
  const files = (dir) => Object.fromEntries(fs.readdirSync(dir).filter((f) => FILE.test(f)).map((f) => [f, fs.readFileSync(path.join(dir, f), 'utf8')]));

  // the commands of the employees: node office.js app …
  async function helper(oid, who, b) {
    try {
      const cmd = String(b.cmd || 'list'), dir = String(b.dir || ''), name = who.name;
      if (cmd === 'list') { const l = ids().map((id) => [id, readMeta(id)]).filter(([, m]) => mine(m, oid) && !orphan(m)); return [200, { text: l.map(([id, m]) => `${id}: ${m.what}${!live(id) ? ' ' + t('(waits for the owner)') : m.on ? '' : ' ' + t('(turned off)')}`).join('\n') || t('No apps in this office yet. To build one: app guide') }]; }
      if (cmd === 'guide') return [200, { text: fs.readFileSync(path.join(__dirname, 'apps', 'GUIDE.md'), 'utf8') }];
      if (cmd === 'new') return [200, { files: example() }];
      if (cmd === 'copy') { const id = String(b.app || ''), m = get(id, oid); if (m.office !== oid) throw fail(t('this app belongs to another office: only they can change it'), 403); return [200, { files: files(live(id) ? at(id, 'code') : at(id, 'next')) }]; }
      if (cmd === 'submit' || cmd === 'try') {
        if (!path.isAbsolute(dir)) throw fail(t('the folder does not exist: {root}', { root: dir }));
        if (cmd === 'submit') return [200, { text: await submit(oid, name, dir, b.why) }];
        const r = await trial(oid, name, dir, b.action ? String(b.action) : '', b.data, { owner: !!b.owner, reset: !!b.reset, web: b.web }); return [200, r && r.try ? r : { text: r }];
      }
      if (cmd === 'run') { const id = String(b.app || ''), m = get(id, oid); ready(id, m); if (!b.action || b.action === 'help') return [200, { text: guide(at(id, 'code'), await card(at(id, 'code'), id), id) }]; const out = {}, v = await action(id, String(b.action), b.data, { who: name, office: oid, out }); return [200, { text: text(v) + (out.sends ? '\n' + t('(What it sends leaves with the owner\'s yes, in the Apps tab.)') : '') }]; }
      return [400, { error: t('unknown action') }];
    } catch (e) { return [e.code >= 400 ? e.code : 400, { error: vault.redact(e.message) }]; }
  }

  // ---- the owner's side
  const read1 = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
  const used = (id) => db.prepare("SELECT office, who name, MAX(ts) ts FROM runs WHERE app=? AND office<>'' AND ts>? GROUP BY office, who ORDER BY ts DESC LIMIT 20").all(id, new Date(Date.now() - 30 * 864e5).toISOString()).filter((x) => offices().has(x.office));   // who used it in the last month
  function view(id) {
    const m = readMeta(id), last = row('SELECT ts, who, action, ok, error FROM runs WHERE app=? ORDER BY id DESC LIMIT 1', id); let have = new Set(); try { have = new Set(vault.names()); } catch {}
    const o = offices().get(m.office);
    return { id, name: m.name, what: m.what, version: m.version || '', by: m.by, office: m.office, office_name: o ? o.meta.name : '', everyone: !!m.everyone, on: !!m.on, live: live(id), page: !!m.page, created: m.created, updated: m.updated || '', sites: m.sites || [], keys: Object.entries(m.keys || {}).map(([k, x]) => ({ name: k, site: x.site, there: have.has(k) })), always: m.always || [], pending: m.pending ? { ...m.pending, keys: m.pending.keys.map((k) => ({ ...k, there: have.has(k.name) })) } : null, asks: waiting(id), last: last || null, users: used(id) };
  }
  // the page of an app lives in a closed frame: it cannot reach Rebel Company, the web or the other apps; it can only ask the window around it to run its actions
  function page(dir) {
    const n = crypto.randomBytes(12).toString('base64'), safe = (s) => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--'), A = path.join(__dirname, 'apps');
    return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${n}'; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${read1(path.join(A, 'base.css'))}</style></head><body>${((h) => (/<main[\s>]/i.test(h) ? h : `<main>${h}</main>`))(read1(path.join(dir, 'page.html')))}<script nonce="${n}">${safe(read1(path.join(A, 'base.js')))}</script><script nonce="${n}">${safe(read1(path.join(dir, 'page.js')))}</script></body></html>`;
  }
  async function owner(p, m, b, url) {
    const q = p.split('/').slice(3), id = q[0] || '', what = q[1] || '';
    try {
      if (!id) { if (m !== 'GET') return null; const oid = url.searchParams.get('office') || '', all = url.searchParams.get('all'); return [200, { items: ids().filter((x) => { const y = readMeta(x); return all || mine(y, oid) || orphan(y); }).map(view) }]; }
      const M = get(id);
      if (m === 'GET' && what === 'page') { ready(id, M); return [200, { html: page(at(id, 'code')) }]; }
      if (m === 'GET' && what === 'log') return [200, { runs: db.prepare('SELECT ts, action, who, ok, ms, error FROM runs WHERE app=? ORDER BY id DESC LIMIT 60').all(id), web: db.prepare('SELECT ts, action, who, method, url, status, size, how, error FROM web WHERE app=? ORDER BY id DESC LIMIT 100').all(id), asks: db.prepare("SELECT id, ts, who, req, state, status, note, done_at FROM asks WHERE app=? AND state<>'waiting' ORDER BY ts DESC LIMIT 40").all(id).map(({ req, ...x }) => { const r = JSON.parse(req); return { ...x, what: r.what, method: r.method, url: r.url }; }) }];
      if (m === 'GET' && what === 'code') return [200, { files: files(M.pending ? at(id, 'next') : at(id, 'code')) }];
      if (m !== 'POST') return null;
      if (what === 'call') { const v = await action(id, String(b.action || ''), b.data, { who: 'owner', owner: true }); return [200, { value: v }]; }
      if (what === 'decide') {
        if (!M.pending) throw fail(t('already decided'), 409);
        if (b.ts !== M.pending.ts) throw fail(t('the app changed in the meantime: look at it again'), 409);
        if (!b.ok) { fs.rmSync(at(id, 'next'), { recursive: true, force: true }); cards.delete(at(id, 'next')); if (M.pending.first) { drop(id); return [200, { ok: true, gone: true }]; } delete M.pending; saveMeta(id, M); tell(id); return [200, { ok: true }]; }
        const c = await card(at(id, 'next'), id); M.sites = c.web.sites; M.keys = c.web.keys; delete M.pending; await install(id, M, c); tell(id); return [200, { ok: true }];
      }
      if (what === 'ask') {
        const x = row("SELECT * FROM asks WHERE id=? AND app=? AND state='waiting'", String(b.ask || ''), id); if (!x) throw fail(t('already decided'), 409); const rq = JSON.parse(x.req);
        if (!b.ok) { db.prepare("UPDATE asks SET state='refused', note=?, done_at=? WHERE id=?").run(String(b.note || '').slice(0, 400), new Date().toISOString(), x.id); await after(x, rq, { ok: false, refused: true, note: String(b.note || '').slice(0, 400) }); return [200, { ok: true }]; }
        const k = noKey(await card(at(id, 'code'), id), rq); if (k) throw fail(t('the key {k} is not in the Vault: the owner has to add it', { k }), 409);   // it keeps waiting: the yes is not lost
        if (b.always) { M.always = [...new Set([...(M.always || []), place(rq)])]; saveMeta(id, M); }
        const r = await deliver(x.id, b.always ? 'always' : 'yes'); return [200, { ok: true, sent: r.ok, status: r.status, error: r.ok ? '' : r.error || String(r.text || '').slice(0, 200) }];
      }
      if (what === 'set') { if (typeof b.on === 'boolean') M.on = b.on; if (typeof b.everyone === 'boolean') M.everyone = b.everyone; if (typeof b.forget === 'string') M.always = (M.always || []).filter((x) => x !== b.forget); if (typeof b.office === 'string' && offices().has(b.office)) M.office = b.office; saveMeta(id, M); return [200, { ok: true }]; }
      if (what === 'remove') { drop(id); return [200, { ok: true }]; }
      return null;
    } catch (e) { return [e.code >= 400 ? e.code : 400, { error: vault.redact(e.message) }]; }
  }
  function drop(id) {   // out of the list, but its folder is kept: nothing is lost by a wrong click
    stop(id); const to = path.join(root, '.removed'); fs.mkdirSync(to, { recursive: true }); fs.renameSync(at(id), path.join(to, `${id}-${Date.now()}`)); for (const k of [...cards.keys()]) if (k.startsWith(at(id) + path.sep)) cards.delete(k);
    db.prepare("UPDATE asks SET state='refused', done_at=? WHERE app=? AND state='waiting'").run(new Date().toISOString(), id); notifRead((x) => x.key === `app:${id}`); gemit('apps', { app: id });
  }
  // the page of a trial, for the agent that is building it: same closed frame, trial data only
  async function trialPage(p, m, b) {
    const [, , , tk, call_] = p.split('/'), T = trials.get(tk || ''); if (!T) return null;
    if (m === 'POST' && call_ === 'call') { try { const x = { ...T }, v = await action(T.id, String(b.action || ''), b.data, { who: 'owner', owner: true, test: x }); await fakeSends(T.id, x, T.who); return [200, { value: v }]; } catch (e) { return [400, { error: e.message }]; } }
    if (m !== 'GET' || call_) return null;
    const src = JSON.stringify(page(T.dir)).replace(/</g, '\\u003c');
    return [200, `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${T.id}</title><style>html,body,iframe{margin:0;border:0;width:100%;height:100%;display:block}</style></head><body><iframe id="f" sandbox="allow-scripts"></iframe><script>const f=document.getElementById('f');addEventListener('message',async(e)=>{if(e.source!==f.contentWindow||!e.data)return;if(/^https?:/i.test(e.data.open||''))return window.open(e.data.open,'_blank','noopener,noreferrer');if(!e.data.n)return;let r;try{r=await fetch(location.pathname+'/call',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:e.data.action,data:e.data.data})}).then((x)=>x.json())}catch(x){r={error:String(x)}}f.contentWindow.postMessage({n:e.data.n,...r},'*')});f.srcdoc=${src}</script></body></html>`, 'text/html'];
  }

  // ---- backup and move to another computer: code, permissions and a clean copy of the data
  function snapshot(to) {
    const L = ids(); if (!L.length) return 0; fs.mkdirSync(to, { recursive: true });
    const into = (from, f) => { const d = new DatabaseSync(from); try { d.exec('PRAGMA busy_timeout=4000'); d.exec(`VACUUM INTO '${f.replace(/'/g, "''")}'`); } finally { d.close(); } };
    into(path.join(root, 'apps.db'), path.join(to, 'apps.db'));
    for (const id of L) { const d = path.join(to, id); fs.mkdirSync(d); for (const x of ['code', 'next', 'meta.json']) if (fs.existsSync(at(id, x))) fs.cpSync(at(id, x), path.join(d, x), { recursive: true }); if (fs.existsSync(at(id, 'data.db'))) into(at(id, 'data.db'), path.join(d, 'data.db')); }
    return L.length;
  }
  const close = () => { for (const id of [...hosts.keys()]) stop(id); try { db.close(); } catch {} };
  return { helper, owner, trialPage, snapshot, close, submit, _: { publicIp, deliver, action, card, at } };
};
module.exports.publicIp = publicIp;
