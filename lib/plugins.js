'use strict';
// Plugins: the code part of a module. A module file that carries `code` (server.js, client.js, client.css) becomes a plugin:
//  - it is installed only if signed by a TRUSTED publisher (lib/trusted-publishers.json, plus fingerprints the owner adds by hand
//    in <data>/trusted-publishers.json). Plugin code runs on this computer with the app's own rights: there is no sandbox,
//    the trust is the signature;
//  - at every start the whole signed file is verified again (signature, trusted key, not expired) and only then loaded;
//  - server.js exports register(api); its routes live under /api/plugin/<id>/…; client.js / client.css are served to the page.
// A plugin whose licence has expired stays installed but dormant (its routes answer 404, its client is not loaded).
const fs = require('fs');
const path = require('path');
const APK = require('./agentpack');
const MOD = require('./modules');

function trustedFingerprints(DATA) {
  const out = [];
  const add = (v) => { const f = typeof v === 'string' ? v : v && v.fingerprint; if (f) out.push(String(f)); };
  try { JSON.parse(fs.readFileSync(path.join(__dirname, 'trusted-publishers.json'), 'utf8')).forEach(add); } catch {}
  try { JSON.parse(fs.readFileSync(path.join(DATA, 'trusted-publishers.json'), 'utf8')).forEach(add); } catch {}
  return out;
}

// ctx: { DATA, send, readBody, gemit, getOffices, t, log }
function create(ctx) {
  const { DATA } = ctx;
  const state = new Map();    // id -> { ok, error, name, version, provides, client, css, routes: [] }
  const dir = (id) => path.join(DATA, 'plugins', id);

  function unload(id) {
    const old = state.get(id); if (old) { for (const t of old.timers) clearInterval(t); if (old.peer && ctx.dropPeer) { try { ctx.dropPeer(old.peer); } catch {} } }
    if (old && old.guests && ctx.setGuests) ctx.setGuests(null);
    state.delete(id);
    const d = dir(id);
    for (const k of Object.keys(require.cache)) if (k.startsWith(path.join(d, 'run') + path.sep)) delete require.cache[k];
  }

  function load(id) {
    unload(id);
    const st = { ok: false, error: '', name: id, version: '', provides: [], client: false, css: false, routes: [], steps: {}, kinds: {}, helpers: {}, perOffice: [], timers: [], peer: null };
    state.set(id, st);
    try {
      const pkg = JSON.parse(fs.readFileSync(path.join(dir(id), 'module.json'), 'utf8'));
      MOD.check(pkg);
      const v = APK.verify(pkg);
      st.name = String(pkg.meta.name); st.version = String(pkg.meta.version); st.provides = (pkg.meta.provides || []).map(String);
      if (!v.signed || !v.ok) throw new Error('bad_signature');
      if (!trustedFingerprints(DATA).map(MOD.normFp).includes(MOD.normFp(v.fingerprint))) throw new Error('untrusted_code');
      if (pkg.meta.expires && pkg.meta.expires < new Date().toISOString().slice(0, 10)) throw new Error('expired');
      const run = path.join(dir(id), 'run');
      fs.rmSync(run, { recursive: true, force: true }); fs.mkdirSync(run, { recursive: true });
      for (const [f, text] of Object.entries(pkg.code || {})) fs.writeFileSync(path.join(run, f), text);
      st.client = !!(pkg.code && pkg.code['client.js']); st.css = !!(pkg.code && pkg.code['client.css']);
      if (pkg.code && pkg.code['server.js']) {
        const mod = require(path.join(run, 'server.js'));
        if (typeof mod.register !== 'function') throw new Error('no_register');
        mod.register({
          id, DATA, t: ctx.t, send: ctx.send, readBody: ctx.readBody, gemit: ctx.gemit, log: (...a) => ctx.log(`[plugin ${id}]`, ...a),
          get offices() { return ctx.getOffices(); },
          core: ctx.core,
          dataDir: (() => { const d = path.join(DATA, 'plugin-data', id); fs.mkdirSync(d, { recursive: true }); return d; })(),
          route(method, sub, fn) { st.routes.push({ method: String(method).toUpperCase(), sub, fn }); },
          // a type of step inside an approval plan: validate(st, at, helpers) returns the cleaned step, apply(st, ctx) does it once the owner approves
          stepType(type, def) { st.steps[String(type)] = def; },
          // a kind for the command "propose <kind>": fn({ b, who, office, meta }) fills b.steps and sets b.kind = 'plan' (or throws)
          proposeKind(kind, fn) { st.kinds[String(kind)] = fn; },
          // an employee helper route (/api/h/<name>, used by the agents' commands): fn({ b, who, m, url, res, send, office }) answers it
          helperRoute(name, fn) { st.helpers[String(name)] = fn; },
          // fn(office) now for every open office, and later for each office that opens
          eachOffice(fn) { st.perOffice.push(fn); for (const o of ctx.getOffices().values()) { try { fn(o); } catch (e) { ctx.log(`[plugin ${id}]`, e.message); } } },
          // the link with other apps: initFn(peerCtx) returns the object the core calls (see the facade in server.js); stopped when the module is removed
          setPeer(initFn) { st.peer = ctx.setPeer(initFn); },
          // collaborators on a server: provider = { login, check, serve } (see lib/access.js); only works in server mode, returns whether it is on
          guestGate(provider) { st.guests = provider; return ctx.setGuests ? ctx.setGuests(provider) : false; },
          // the port of this app on the loopback: a module that answers for collaborators calls the app there
          port: ctx.port,
          // a timer that is stopped when the module is removed
          interval(fn, ms) { const h = setInterval(() => { try { fn(); } catch (e) { ctx.log(`[plugin ${id}]`, e.message); } }, ms); st.timers.push(h); return h; },
        });
      }
      st.ok = true;
    } catch (e) { st.ok = false; st.error = String(e && e.message || e); ctx.log(`[plugin ${id}] not loaded: ${st.error}`); }
    return st;
  }

  function loadAll() {
    for (const r of MOD.installed(DATA)) if (r.code && MOD.ID_RE.test(r.id)) load(r.id);
  }

  function remove(id) {
    unload(id);
    fs.rmSync(dir(id), { recursive: true, force: true });
  }

  const active = () => [...state.values()].filter((s) => s.ok);
  const stepType = (type) => { for (const s of active()) if (s.steps[type]) return s.steps[type]; return null; };
  const proposeKind = (kind) => { for (const s of active()) if (s.kinds[kind]) return s.kinds[kind]; return null; };
  const helperRoute = (name) => { for (const s of active()) if (s.helpers[name]) return s.helpers[name]; return null; };
  const officeReady = (o) => { for (const s of active()) for (const fn of s.perOffice) { try { fn(o); } catch (e) { ctx.log(`[plugin]`, e.message); } } };
  const features = () => [].concat(...[...state.values()].filter((s) => s.ok).map((s) => s.provides));
  const has = (f) => features().includes(f);
  const status = (id) => { const s = state.get(id); return s ? { active: s.ok, error: s.error } : { active: false, error: '' }; };

  // GET /api/plugins/client.js (small loader that adds one <script> per active plugin) and /api/plugin/<id>/…; true when answered
  async function handle(req, res, url, p, m) {
    if (m === 'GET' && p === '/api/plugins/client.js') {
      const act = [...state.entries()].filter(([, s]) => s.ok);
      let catalog = {}; try { catalog = JSON.parse(fs.readFileSync(path.join(__dirname, 'pro-features.json'), 'utf8')); } catch {}
      const js = `window.REBEL = window.REBEL || {}; REBEL.ready = true; REBEL.features = ${JSON.stringify(features())}; REBEL.catalog = ${JSON.stringify(catalog)}; REBEL.has = (f) => REBEL.features.indexOf(f) >= 0;\n`
        + act.map(([id, s]) => `${s.css ? `(function(){var l=document.createElement('link');l.rel='stylesheet';l.href='/api/plugin/${id}/client.css';document.head.appendChild(l);})();` : ''}${s.client ? `(function(){var e=document.createElement('script');e.src='/api/plugin/${id}/client.js';document.body.appendChild(e);})();` : ''}`).join('\n');
      ctx.send(res, 200, js, 'application/javascript'); return true;
    }
    const mm = p.match(/^\/api\/plugin\/([a-z0-9][a-z0-9-]{1,47})(\/.*)?$/);
    if (!mm) return false;
    const st = state.get(mm[1]); const sub = mm[2] || '/';
    if (!st || !st.ok) { ctx.send(res, 404, { error: ctx.t('not found') }); return true; }
    if (m === 'GET' && sub === '/client.js' && st.client) { ctx.send(res, 200, fs.readFileSync(path.join(dir(mm[1]), 'run', 'client.js'), 'utf8'), 'application/javascript'); return true; }
    if (m === 'GET' && sub === '/client.css' && st.css) { ctx.send(res, 200, fs.readFileSync(path.join(dir(mm[1]), 'run', 'client.css'), 'utf8'), 'text/css'); return true; }
    const r = st.routes.find((x) => x.method === m && (x.sub instanceof RegExp ? x.sub.test(sub) : x.sub === sub));
    if (!r) { ctx.send(res, 404, { error: ctx.t('not found') }); return true; }
    try { await r.fn({ req, res, url, p, m, sub, match: r.sub instanceof RegExp ? sub.match(r.sub) : null, send: ctx.send, readBody: ctx.readBody }); }
    catch (e) { if (!res.headersSent) ctx.send(res, 500, { error: String(e && e.message || e) }); }
    return true;
  }

  return { load, loadAll, remove, unload, handle, features, has, status, stepType, proposeKind, helperRoute, officeReady, trusted: () => trustedFingerprints(DATA) };
}

module.exports = { create, trustedFingerprints };
