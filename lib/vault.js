'use strict';
// The Vault: the credentials the app and the employees use (API keys, passwords, tokens), in ONE place.
//  - on disk: data/vault.enc, encrypted (AES-256-GCM). The key to open it is kept by the operating system:
//      macOS → the Keychain ("security"), Windows → DPAPI (only this Windows user can unlock it), elsewhere → data/vault.key (0600)
//  - every credential: name (an environment variable name), value, description, who may use it (offices / single employees)
//  - employees receive the ones granted to them as environment variables; their instructions only list the NAMES
//  - the values are hidden in chats and events, never exported with an employee and never sent to linked companies
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const NAME_RE = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;
const SERVICE = 'rebel-company-vault';

function osKey(DATA) {
  const account = crypto.createHash('sha256').update(path.resolve(DATA)).digest('hex').slice(0, 16);   // one key per installation
  const fileKey = path.join(DATA, 'vault.key');
  if (fs.existsSync(fileKey)) { const k = fs.readFileSync(fileKey, 'utf8').trim(); if (k) return { key: Buffer.from(k, 'base64'), how: 'file' }; }   // a key made earlier as a file stays the key of this vault
  if (process.platform === 'darwin') {
    const sec = (args) => execFileSync('security', args, { stdio: ['ignore', 'pipe', 'ignore'], timeout: 10000 }).toString().trim();   // never wait for a dialog forever
    try { const k = sec(['find-generic-password', '-s', SERVICE, '-a', account, '-w']); if (k) return { key: Buffer.from(k, 'base64'), how: 'keychain' }; } catch {}
    if (!fs.existsSync(path.join(DATA, 'vault.enc'))) {   // a new vault: its key goes into the Keychain (an existing vault without its key must not get a new one)
      const k = crypto.randomBytes(32).toString('base64');
      try { sec(['add-generic-password', '-U', '-s', SERVICE, '-a', account, '-l', 'Rebel Company — vault', '-w', k]); if (sec(['find-generic-password', '-s', SERVICE, '-a', account, '-w']) === k) return { key: Buffer.from(k, 'base64'), how: 'keychain' }; } catch {}
    } else throw new Error('vault_locked');
  }
  if (process.platform === 'win32') {
    const f = path.join(DATA, 'vault.key.dpapi');
    const ps = (script, input) => execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], { input, windowsHide: true, timeout: 30000 }).toString().trim();
    const pre = 'Add-Type -AssemblyName System.Security;';
    try {
      if (fs.existsSync(f)) {
        const k = ps(`${pre}$b=[Convert]::FromBase64String([Console]::In.ReadToEnd().Trim());[Convert]::ToBase64String([Security.Cryptography.ProtectedData]::Unprotect($b,$null,'CurrentUser'))`, fs.readFileSync(f, 'utf8'));
        return { key: Buffer.from(k, 'base64'), how: 'dpapi' };
      }
      if (fs.existsSync(path.join(DATA, 'vault.enc'))) throw new Error('vault_locked');
      const raw = crypto.randomBytes(32);
      const prot = ps(`${pre}$b=[Convert]::FromBase64String([Console]::In.ReadToEnd().Trim());[Convert]::ToBase64String([Security.Cryptography.ProtectedData]::Protect($b,$null,'CurrentUser'))`, raw.toString('base64'));
      fs.writeFileSync(f, prot, { mode: 0o600 });
      return { key: raw, how: 'dpapi' };
    } catch (err) { if (err.message === 'vault_locked') throw err; }
  }
  if (fs.existsSync(path.join(DATA, 'vault.enc'))) throw new Error('vault_locked');   // never replace the key of a vault that already has data
  const raw = crypto.randomBytes(32); fs.writeFileSync(fileKey, raw.toString('base64'), { mode: 0o600 });   // fallback: a key file only this user can read
  return { key: raw, how: 'file' };
}

// .env text -> [{ name, value }] (comments, "export", quotes)
function parseEnv(text) {
  const out = [];
  for (const line0 of String(text || '').split(/\r?\n/)) {
    const line = line0.trim(); if (!line || line.startsWith('#')) continue;
    const m = line.replace(/^export\s+/, '').match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/); if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) { v = v.slice(1, -1); if (m[2].trim().startsWith('"')) v = v.replace(/\\n/g, '\n').replace(/\\"/g, '"'); }
    else v = v.replace(/\s+#.*$/, '');
    out.push({ name: m[1], value: v });
  }
  return out;
}
const envLine = (n, v) => `${n}=${/[\s#"'$`\\]/.test(v) || v === '' ? JSON.stringify(v) : v}`;

module.exports = function makeVault({ DATA }) {
  const FILE = path.join(DATA, 'vault.enc');
  let K = null, items = null;
  const key = () => { if (!K) K = osKey(DATA); return K; };
  function load() {
    if (items) return items;
    try {
      const b = fs.readFileSync(FILE);
      const d = crypto.createDecipheriv('aes-256-gcm', key().key, b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28));
      items = JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8')).items || [];
    } catch (err) { if (fs.existsSync(FILE) || err.message === 'vault_locked') throw new Error('vault_locked'); items = []; }
    return items;
  }
  function save() {
    const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key().key, iv);
    const enc = Buffer.concat([c.update(JSON.stringify({ v: 1, items })), c.final()]);
    const tmp = `${FILE}.tmp`; fs.writeFileSync(tmp, Buffer.concat([iv, c.getAuthTag(), enc]), { mode: 0o600 }); fs.renameSync(tmp, FILE);
  }
  const mask = (v) => (v.length <= 4 ? '••••' : `••••${v.slice(-4)}`);
  const pub = (x) => ({ name: x.name, description: x.description || '', mask: x.value ? mask(x.value) : '', length: x.value.length, pending: !x.value, requested_by: x.requested_by || '', grants: x.grants || { offices: [], employees: [] }, updated: x.updated });

  function list() { return load().map(pub); }
  function get(name) { const x = load().find((i) => i.name === name); return x && x.value ? x.value : null; }
  // an employee asks for a credential: a new name becomes an empty entry "to fill" already meant for them; an existing one is NOT
  // given (the owner decides with “allow”): the answer says which case it is
  function request(name, description, empKey, who) {
    if (!NAME_RE.test(String(name || ''))) throw new Error('bad_name');
    const all = load(); const x = all.find((i) => i.name === name);
    if (x) { const g = x.grants || {}; const granted = (g.employees || []).includes(empKey) || (g.offices || []).includes(String(empKey).split('/')[0]); return { exists: true, pending: !x.value, granted }; }
    all.push({ name, value: '', description: String(description || '').slice(0, 300), grants: { offices: [], employees: [empKey] }, requested_by: String(who || '').slice(0, 80), created: new Date().toISOString(), updated: new Date().toISOString() });
    all.sort((a, b) => a.name.localeCompare(b.name)); save();
    return { exists: false, pending: true, granted: true };
  }
  function set(name, value, description, grants) {
    if (!NAME_RE.test(String(name || ''))) throw new Error('bad_name');
    if (typeof value !== 'string' || !value.length || value.length > 20000) throw new Error('bad_value');
    const all = load(); let x = all.find((i) => i.name === name);
    if (!x) { x = { name, value, description: '', grants: { offices: [], employees: [] }, created: new Date().toISOString() }; all.push(x); }
    else x.value = value;
    if (description !== undefined) x.description = String(description || '').slice(0, 300);
    if (grants) x.grants = { offices: [...new Set((grants.offices || []).map(String))], employees: [...new Set((grants.employees || []).map(String))] };
    x.updated = new Date().toISOString();
    all.sort((a, b) => a.name.localeCompare(b.name)); save();
    return pub(x);
  }
  function describe(name, description) { const x = load().find((i) => i.name === name); if (!x) return false; x.description = String(description || '').slice(0, 300); x.updated = new Date().toISOString(); save(); return true; }
  function grant(name, grants) { const x = load().find((i) => i.name === name); if (!x) return false; x.grants = { offices: [...new Set((grants.offices || []).map(String))], employees: [...new Set((grants.employees || []).map(String))] }; x.updated = new Date().toISOString(); save(); return true; }
  function remove(name) { const all = load(); const n = all.filter((i) => i.name !== name); if (n.length === all.length) return false; items = n; save(); return true; }
  function importEnv(text, overwrite) {
    const got = parseEnv(text), all = load(); let added = 0, updated = 0, skipped = 0;
    for (const { name, value } of got) {
      if (!value) { skipped++; continue; }
      const x = all.find((i) => i.name === name);
      if (x && x.value && !overwrite) { skipped++; continue; }   // an entry "to fill" is filled by the import
      if (x) { x.value = value; x.updated = new Date().toISOString(); updated++; }
      else { all.push({ name, value, description: '', grants: { offices: [], employees: [] }, created: new Date().toISOString(), updated: new Date().toISOString() }); added++; }
    }
    all.sort((a, b) => a.name.localeCompare(b.name)); save();
    return { added, updated, skipped, found: got.length };
  }
  // what one employee may use: granted to their office or to them by name ("office/id")
  function forEmployee(officeId, empId) { return load().filter((x) => x.value && ((x.grants || {}).offices?.includes(officeId) || (x.grants || {}).employees?.includes(`${officeId}/${empId}`))); }
  // an employee moves to another office: his own permissions follow him (the ones given to a whole office stay with the office)
  function moveEmployee(oldKey, newKey) { let n = 0; for (const x of load()) { const e = (x.grants || {}).employees; if (e && e.includes(oldKey)) { x.grants.employees = [...new Set(e.map((k) => (k === oldKey ? newKey : k)))]; n++; } } if (n) save(); return n; }
  const envFor = (officeId, empId) => Object.fromEntries(forEmployee(officeId, empId).map((x) => [x.name, x.value]));
  // hides every value (6+ characters) in a text that is about to be shown or stored
  function redact(text) {
    let all; try { all = load(); } catch { return text; }
    let t = String(text ?? '');
    for (const x of all) if (x.value && x.value.length >= 6 && t.includes(x.value)) t = t.split(x.value).join(`[${x.name}]`);
    return t;
  }
  // writes (or updates) a .env in a folder: the chosen names are set, the other lines stay; .env goes into .gitignore if there is one
  function writeEnv(folder, names) {
    const f = path.join(folder, '.env');
    let lines = []; try { lines = fs.readFileSync(f, 'utf8').split(/\r?\n/); } catch {}
    const want = new Map(names.map((n) => [n, get(n)]).filter(([, v]) => v !== null));
    const seen = new Set();
    lines = lines.map((l) => { const m = l.replace(/^export\s+/, '').match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=/); if (m && want.has(m[1])) { seen.add(m[1]); return envLine(m[1], want.get(m[1])); } return l; });
    while (lines.length && lines[lines.length - 1] === '') lines.pop();
    for (const [n, v] of want) if (!seen.has(n)) lines.push(envLine(n, v));
    fs.writeFileSync(f, `${lines.join('\n')}\n`, { mode: 0o600 });
    let ignored = false;
    const gi = path.join(folder, '.gitignore');
    if (fs.existsSync(gi)) { const g = fs.readFileSync(gi, 'utf8'); if (!/^\.env$/m.test(g)) { fs.appendFileSync(gi, `${g.endsWith('\n') ? '' : '\n'}.env\n`); ignored = true; } }
    return { path: f, written: want.size, gitignore: ignored };
  }
  const protection = () => { try { return key().how; } catch { return 'error'; } };
  return { moveEmployee, list, get, set, request, describe, grant, remove, importEnv, forEmployee, envFor, redact, writeEnv, protection, names: () => load().filter((x) => x.value).map((x) => x.name), NAME_RE };
};
module.exports.parseEnv = parseEnv;
