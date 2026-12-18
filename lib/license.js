'use strict';
// Licence code + automatic module updates. The owner types the licence code he got when he subscribed; once a day the app asks the
// service which modules that code includes and installs the newer signed files. ONLY the licence code, a random installation id and version numbers (of the app and of the Pro modules) leave this computer (the id lets the service allow a code on a limited number of installations).
// Nothing is trusted because the service says so: every file goes through modules.install (signature, trusted publisher, expiry).
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const MAX_PKG = 25e6;
const semver = (v) => String(v || '0').split(/[.-]/).slice(0, 3).map((x) => parseInt(x, 10) || 0);
const newer = (a, b) => { const x = semver(a), y = semver(b); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
const urlOk = (u) => { try { const x = new URL(u); return x.protocol === 'https:' || (x.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(x.hostname)); } catch { return false; } };

const SERVICE_URL = 'https://rebel-company-pro.cyberrebellion.workers.dev';

module.exports = function ({ DATA, MOD, installPkg, appVersion = '', defaultUrl = process.env.OFFICE_LICENSE_URL || SERVICE_URL }) {
  const file = path.join(DATA, 'license.json');
  const read = () => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return {}; } };
  const write = (j) => { fs.mkdirSync(DATA, { recursive: true }); fs.writeFileSync(file, JSON.stringify(j, null, 1), { mode: 0o600 }); };
  let running = false;
  const iidOf = () => { const j = read(); if (!/^[a-f0-9]{24,64}$/.test(String(j.iid || ''))) { j.iid = crypto.randomBytes(16).toString('hex'); write(j); } return j.iid; };

  function view() {
    const j = read(), c = String(j.code || '');
    return { has: !!c, hint: c ? c.slice(0, 4) + '…' + c.slice(-2) : '', url: j.url || defaultUrl, last: j.last || '', result: j.result || null };
  }
  function save({ code, url }) {
    const j = read();
    if (code !== undefined) { const c = String(code || '').trim(); if (c.length > 200 || /\s/.test(c)) throw new Error('bad_code'); j.code = c; delete j.result; delete j.last; }
    if (url !== undefined) { const u = String(url || '').trim().replace(/\/+$/, ''); if (u && !urlOk(u)) throw new Error('bad_url'); j.url = u; }
    write(j); return view();
  }
  async function get(u, opts) {
    const r = await fetch(u, { ...opts, signal: AbortSignal.timeout(30000) });
    const t = await r.text(); if (t.length > MAX_PKG) throw new Error('too_big');
    let j = null; try { j = JSON.parse(t); } catch {}
    return { status: r.status, json: j };
  }
  // asks the service and installs what is newer; returns { state, updated:[…], message }
  async function check() {
    if (running) return { state: 'busy' };
    running = true;
    const j = read(); const out = { state: 'ok', updated: [], at: new Date().toISOString() };
    try {
      const base = String(j.url || defaultUrl || '').replace(/\/+$/, '');
      if (!j.code) out.state = 'no_code';
      else if (!base || !urlOk(base)) out.state = 'no_service';
      else {
        const r = await get(base + '/v1/modules', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: j.code, iid: iidOf() }) });
        if (r.status === 401 || r.status === 403 || r.status === 404) out.state = r.json && ['expired', 'in_use', 'update_required'].includes(r.json.error) ? r.json.error : 'invalid';
        else if (r.status !== 200 || !r.json || !Array.isArray(r.json.modules)) out.state = 'error';
        else {
          const have = Object.fromEntries(MOD.installed(DATA).map((x) => [x.id, x.version]));
          for (const it of r.json.modules.slice(0, 30)) {
            const id = String(it.id || ''), ver = String(it.version || '');
            if (!MOD.ID_RE.test(id) || !urlOk(String(it.url || ''))) continue;
            if (have[id] && !newer(ver, have[id])) continue;
            const d = await get(String(it.url), {});
            const pkg = d.json; if (d.status !== 200 || !pkg || !pkg.meta || pkg.meta.id !== id || String(pkg.meta.version) !== ver) { out.state = 'error'; continue; }
            try { installPkg(pkg); out.updated.push(`${id} ${ver}`); } catch (e) { out.state = 'error'; out.failed = (out.failed || []).concat(`${id}: ${e.message}`); }
          }
          // tells the service which versions run here (app + only the modules the service itself offers); best effort, never blocks
          try {
            const now = Object.fromEntries(MOD.installed(DATA).map((x) => [x.id, x.version])), offered = {};
            for (const it of r.json.modules.slice(0, 30)) { const id = String(it.id || ''); if (now[id]) offered[id] = String(now[id]).slice(0, 20); }
            await get(base + '/v1/ping', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: j.code, iid: iidOf(), app: String(appVersion || '').slice(0, 20), mods: offered }) });
          } catch {}
        }
      }
    } catch (e) { out.state = 'error'; out.message = String(e.message || e).slice(0, 200); }
    const k = read(); k.last = out.at; k.result = { state: out.state, updated: out.updated, failed: out.failed || [], message: out.message || '' }; write(k);
    running = false; return out;
  }
  // frees this installation's place on the service (to use the code on another computer)
  async function release() {
    const j = read(); const base = String(j.url || defaultUrl || '').replace(/\/+$/, '');
    if (!j.code || !j.iid || !base || !urlOk(base)) throw new Error('no_code');
    const r = await get(base + '/v1/release', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: j.code, iid: j.iid }) });
    if (r.status !== 200) throw new Error('release_failed');
    const k = read(); delete k.result; delete k.last; write(k); return view();
  }
  // once a day (it looks every hour whether a day has passed)
  function start() {
    const tick = () => { const j = read(); if (j.code && (!j.last || Date.now() - Date.parse(j.last) > 24 * 3600e3)) check().catch(() => {}); };
    setTimeout(tick, 60e3); const t = setInterval(tick, 3600e3); if (t.unref) t.unref();
  }
  return { view, save, check, release, start, newer };
};
