'use strict';
// Optional login for running Rebel Company on a server (OFFICE_HOST set to something other than this computer).
// One owner, one passphrase. The passphrase is stored only as a scrypt hash in data/access.json; a signed cookie keeps the browser logged in.
// A request made from the server itself (employees' helper calls, the owner's own terminal) is never asked for the login: it comes
// from the loopback address with the local Host, and a reverse proxy on the same machine is told apart because it forwards its own Host.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const MIN_LEN = 12;
const DAYS = 30;
const file = (DATA) => path.join(DATA, 'access.json');
const read = (DATA) => { try { return JSON.parse(fs.readFileSync(file(DATA), 'utf8')); } catch { return {}; } };
const hashOf = (pass, salt) => crypto.scryptSync(String(pass), salt, 64).toString('hex');

function setPassphrase(DATA, pass) {
  pass = String(pass || '');
  if (pass.length < MIN_LEN) throw new Error(`the passphrase needs at least ${MIN_LEN} characters`);
  const salt = crypto.randomBytes(16).toString('hex');
  // a new secret also logs out every browser that was logged in with the old passphrase
  const data = { salt, hash: hashOf(pass, salt), secret: crypto.randomBytes(32).toString('hex'), set_at: new Date().toISOString() };
  fs.mkdirSync(DATA, { recursive: true });
  fs.writeFileSync(file(DATA), JSON.stringify(data), { mode: 0o600 });
  try { fs.chmodSync(file(DATA), 0o600); } catch {}
  return true;
}
const hasPassphrase = (DATA) => { const a = read(DATA); return !!(a.hash && a.salt && a.secret); };

// guests: () => the provider a Pro module registered (collaborators with their own name and passphrase), or null.
//   provider.login({ name, passphrase, ip }) -> { token, days } | null     provider.check(token) -> guest | null
//   provider.serve(req, res, url, guest) answers the whole request (the module decides what the guest may do and calls this app from the loopback)
function create({ DATA, PORT, _t, send, readBody, guests }) {
  const prov = () => { try { return (guests && guests()) || null; } catch { return null; } };
  const tries = new Map();   // ip → { n, until }: five wrong passphrases lock that address for 15 minutes
  const sign = (exp) => crypto.createHmac('sha256', read(DATA).secret || '').update(String(exp)).digest('hex');
  const cookieOf = (req) => { const m = String(req.headers.cookie || '').match(/(?:^|;\s*)rc_sid=([0-9]+)\.([0-9a-f]{64})/); return m ? { exp: Number(m[1]), sig: m[2] } : null; };
  const authed = (req) => {
    const c = cookieOf(req); if (!c || c.exp < Date.now() || !hasPassphrase(DATA)) return false;
    const want = Buffer.from(sign(c.exp)), got = Buffer.from(c.sig);
    return want.length === got.length && crypto.timingSafeEqual(want, got);
  };
  const LOOP = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
  const isLocal = (req) => LOOP.has(String(req.socket.remoteAddress || ''))
    && [`127.0.0.1:${PORT}`, `localhost:${PORT}`].includes(String(req.headers.host || ''))
    && !req.headers['x-forwarded-for'] && !req.headers['x-forwarded-host'] && !req.headers.forwarded;
  const secure = (req) => String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https';
  // behind a reverse proxy every visitor reaches us from the proxy's address: with OFFICE_TRUST_PROXY=1 the address the proxy wrote last in x-forwarded-for is used, so one wrong guess does not lock everybody out
  const TRUST = /^(1|true|yes)$/i.test(String(process.env.OFFICE_TRUST_PROXY || ''));
  const ipOf = (req) => {
    if (TRUST) { const f = String(req.headers['x-forwarded-for'] || '').split(',').map((x) => x.trim()).filter(Boolean); if (f.length) return f[f.length - 1]; }
    return String(req.socket.remoteAddress || '');
  };
  const guestCookie = (req) => { const m = String(req.headers.cookie || '').match(/(?:^|;\s*)rc_guest=([A-Za-z0-9._-]{8,400})/); return m ? m[1] : ''; };
  const gcookie = (req, v, maxAge) => `rc_guest=${v}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure(req) ? '; Secure' : ''}`;
  const cookie = (req, v, maxAge) => `rc_sid=${v}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure(req) ? '; Secure' : ''}`;

  const page = () => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Rebel Company</title>
<style>:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0d12;color:#eef1f6;font:15px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
form{width:min(360px,92vw);background:#141821;border:1px solid #232a38;border-radius:16px;padding:24px}h1{font-size:20px;margin:0 0 4px}p{color:#8b95a7;margin:0 0 16px;font-size:13px}
input{width:100%;padding:11px 12px;border-radius:10px;border:1px solid #232a38;background:#0b0d12;color:#eef1f6;font:inherit;margin-bottom:12px}button{width:100%;padding:11px;border:0;border-radius:10px;background:#4f7cff;color:#fff;font:inherit;font-weight:600;cursor:pointer}
#e{color:#ff6b6b;font-size:13px;min-height:18px;margin-top:10px}</style></head><body>
<form id="f"><h1>Rebel Company</h1><p>${_t('Enter the access passphrase of this server.')}</p>
${prov() ? `<input id="n" type="text" autocomplete="username" placeholder="${_t('Your name (collaborators only; the owner leaves it empty)')}">` : ''}<input id="p" type="password" autocomplete="current-password" autofocus placeholder="${_t('Passphrase')}"><button>${_t('Enter')}</button><div id="e"></div></form>
<script>document.getElementById('f').onsubmit=async function(ev){ev.preventDefault();var e=document.getElementById('e');e.textContent='';
try{var r=await fetch('/api/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({passphrase:document.getElementById('p').value,name:(document.getElementById('n')||{}).value||''})});var j=await r.json();
if(r.ok)location.href='/';else e.textContent=j.error||'error'}catch(x){e.textContent=String(x)}}</script></body></html>`;

  // returns true when it answered the request (login page, login, logout, or refusal); false when the request may go on
  async function gate(req, res, url) {
    const p = url.pathname, m = req.method;
    if (p === '/login' && m === 'GET') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); res.end(page()); return true; }
    if (p === '/api/login' && m === 'POST') {
      let okOrigin = false; try { okOrigin = new URL(String(req.headers.origin || '')).host === req.headers.host; } catch {}
      if (!okOrigin) { send(res, 403, { error: _t('invalid origin') }); return true; }
      const t = tries.get(ipOf(req)) || { n: 0, until: 0 };
      if (t.until > Date.now()) { send(res, 429, { error: _t('Too many attempts: try again in a few minutes.') }); return true; }
      let b = {}; try { b = await readBody(req, 1e4); } catch { send(res, 400, { error: _t('invalid JSON') }); return true; }
      const a = read(DATA);
      const gname = String(b.name || '').trim();
      if (gname) {   // a collaborator: checked by the Pro module, same lock after five wrong tries
        let g = null; const pv = prov();
        if (pv) { try { g = await pv.login({ name: gname.slice(0, 60), passphrase: String(b.passphrase || ''), ip: ipOf(req) }); } catch {} }
        if (!g || !g.token) { t.n += 1; if (t.n >= 5) { t.n = 0; t.until = Date.now() + 15 * 60e3; } tries.set(ipOf(req), t); send(res, 401, { error: _t('Wrong name or passphrase.') }); return true; }
        tries.delete(ipOf(req));
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'set-cookie': gcookie(req, g.token, Math.round((g.days || 7) * 86400)) });
        res.end(JSON.stringify({ ok: true })); return true;
      }
      let ok = false;
      if (a.hash && a.salt) { const want = Buffer.from(a.hash, 'hex'), got = Buffer.from(hashOf(String(b.passphrase || ''), a.salt), 'hex'); ok = want.length === got.length && crypto.timingSafeEqual(want, got); }
      if (!ok) { t.n += 1; if (t.n >= 5) { t.n = 0; t.until = Date.now() + 15 * 60e3; } tries.set(ipOf(req), t); send(res, 401, { error: _t('Wrong passphrase.') }); return true; }
      tries.delete(ipOf(req));
      const exp = Date.now() + DAYS * 86400e3;
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'set-cookie': cookie(req, `${exp}.${sign(exp)}`, DAYS * 86400) });
      res.end(JSON.stringify({ ok: true })); return true;
    }
    if (p === '/logout') { res.writeHead(302, { location: '/login', 'set-cookie': [cookie(req, '', 0), gcookie(req, '', 0)], 'cache-control': 'no-store' }); res.end(); return true; }
    if (isLocal(req) || authed(req)) return false;
    const gt = guestCookie(req), pv = gt ? prov() : null;
    if (pv) {   // a collaborator: the module answers, always through its own rules
      let g = null; try { g = pv.check(gt); } catch {}
      if (g) {
        if (m !== 'GET' && m !== 'HEAD') { let okO = false; try { okO = new URL(String(req.headers.origin || '')).host === req.headers.host; } catch {} if (!okO) { send(res, 403, { error: _t('invalid origin') }); return true; } }
        try { await pv.serve(req, res, url, g); } catch (e) { try { if (!res.headersSent) send(res, 502, { error: String(e && e.message || e) }); else res.end(); } catch {} }
        return true;
      }
    }
    if (p.startsWith('/api/')) { send(res, 401, { error: _t('login required') }); return true; }
    res.writeHead(302, { location: '/login', 'cache-control': 'no-store' }); res.end(); return true;
  }
  return { gate, authed, isLocal };
}

module.exports = { create, setPassphrase, hasPassphrase, MIN_LEN };
