'use strict';
// A portable employee: the ".rebel-agent" file. One JSON with who they are, their brain (instructions, model, permissions),
// their own skills (files included), what they need (connections, plugin skills) and, if chosen, their fixed notes / notes.
// Never inside: the conversation (session), the working folders, the computer's paths, secrets the owner chose to remove.
//  - signed by the author (Ed25519 key kept in data/author-key.json): whoever imports sees "original by X" or "changed by someone"
//  - uid + version: a newer export of the same employee is recognised as an update, not as a new person
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const FORMAT = 'rebel-agent', V = 1;
const MAX_SKILL_BYTES = 1.5e6, MAX_FILE = 400e3, MAX_SKILL_FILES = 80;
const LICENSE_FILE = /^(LICEN[CS]E|NOTICE|COPYING)$/i;
const TEXT_EXT = /\.(md|markdown|txt|json|ya?ml|csv|tsv|py|js|mjs|cjs|ts|sh|html?|css|xml|toml|ini|sql|r|rb|go|java|kt|swift|php)$/i;

// ── canonical JSON (stable key order) for signing ──
function canon(v) {
  if (Array.isArray(v)) return `[${v.map(canon).join(',')}]`;
  if (v && typeof v === 'object') return `{${Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => `${JSON.stringify(k)}:${canon(v[k])}`).join(',')}}`;
  return JSON.stringify(v);
}
const body = (pkg) => { const { sig, ...rest } = pkg; return canon(rest); };

// ── author key ──
function authorKey(DATA) {
  const f = path.join(DATA, 'author-key.json');
  try { const j = JSON.parse(fs.readFileSync(f, 'utf8')); if (j.priv && j.pub) return j; } catch {}
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
  const j = { pub: publicKey.export({ type: 'spki', format: 'der' }).toString('base64'), priv: privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64'), created: new Date().toISOString() };
  fs.writeFileSync(f, JSON.stringify(j, null, 1), { mode: 0o600 });
  return j;
}
const fingerprint = (pubB64) => crypto.createHash('sha256').update(Buffer.from(pubB64, 'base64')).digest('hex').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
function sign(pkg, key) {
  const k = crypto.createPrivateKey({ key: Buffer.from(key.priv, 'base64'), format: 'der', type: 'pkcs8' });
  return crypto.sign(null, Buffer.from(body(pkg)), k).toString('base64');
}
function verify(pkg) {
  try {
    const pub = pkg && pkg.meta && pkg.meta.author && pkg.meta.author.key;
    if (!pub || !pkg.sig) return { ok: false, signed: false };
    const k = crypto.createPublicKey({ key: Buffer.from(pub, 'base64'), format: 'der', type: 'spki' });
    return { ok: crypto.verify(null, Buffer.from(body(pkg)), k, Buffer.from(pkg.sig, 'base64')), signed: true, fingerprint: fingerprint(pub) };
  } catch { return { ok: false, signed: true }; }
}

// ── secrets: what must not leave the computer by mistake ──
const SECRET_RES = [
  ['API key', /\b(sk-(?:ant-|proj-|or-v1-)?[A-Za-z0-9_-]{20,})/g], ['GitHub token', /\b(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})/g],
  ['AWS key', /\b(AKIA[0-9A-Z]{16})\b/g], ['Slack token', /\b(xox[abposr]-[A-Za-z0-9-]{10,})/g], ['Google key', /\b(AIza[0-9A-Za-z_-]{35})\b/g],
  ['Stripe key', /\b((?:sk|rk|pk)_(?:live|test)_[A-Za-z0-9]{16,})/g], ['private key', /(-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----)/g],
  ['JWT', /\b(eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,})/g],
  ['password', /(?:password|passwd|pwd|parola d'ordine|passphrase)\s*[:=]\s*["']?([^\s"'`]{6,})/gi],
  ['token', /(?:token|secret|api[_-]?key|apikey)\s*[:=]\s*["']?([A-Za-z0-9_\-./+=]{16,})/gi],
];
function findSecrets(text) {
  const out = []; const t = String(text || '');
  for (const [kind, re] of SECRET_RES) { re.lastIndex = 0; let m; while ((m = re.exec(t))) { const v = m[1]; if (!out.some((x) => x.value === v)) out.push({ kind, value: v, preview: v.length > 12 ? `${v.slice(0, 4)}…${v.slice(-3)}` : '•••' }); } }
  return out;
}
const scrub = (text, secrets) => secrets.reduce((t, s) => t.split(s.value).join('[REMOVED]'), String(text || ''));

// ── skills: the owner's own skill folders go inside the file; plugin skills are only named ──
function readSkillFolder(dir) {
  const files = {}; let total = 0;
  const walk = (d, rel) => {
    for (const n of fs.readdirSync(d)) {
      if (n.startsWith('.') || n === 'node_modules') continue;
      const p = path.join(d, n), r = rel ? `${rel}/${n}` : n, st = fs.statSync(p);
      if (st.isDirectory()) { walk(p, r); continue; }
      if (!TEXT_EXT.test(n) || st.size > MAX_FILE) continue;   // only text files: no binaries travel inside an employee
      total += st.size; if (total > MAX_SKILL_BYTES) throw new Error('skill_too_big');
      files[r] = fs.readFileSync(p, 'utf8');
    }
  };
  walk(dir, '');
  if (!files['SKILL.md']) throw new Error('no_skill_md');
  return files;
}
const safeRel = (r) => typeof r === 'string' && r.length < 200 && !r.includes('\0') && !r.split('/').some((x) => !x || x === '.' || x === '..') && !path.isAbsolute(r) && (TEXT_EXT.test(r) || LICENSE_FILE.test(r.split('/').pop()));
const skillsDir = () => path.join(os.homedir(), '.claude', 'skills');
const slug = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'skill';
// a skill travelling on its own (.rebel-skill): like above, plus the license files, and the list of what stays behind
function readSkillPack(dir) {
  const files = {}, skipped = []; let total = 0, count = 0;
  const walk = (d, rel) => {
    for (const n of fs.readdirSync(d)) {
      if (n.startsWith('.') || n === 'node_modules') continue;
      const p = path.join(d, n), r = rel ? `${rel}/${n}` : n, st = fs.statSync(p);
      if (st.isDirectory()) { walk(p, r); continue; }
      if (!safeRel(r) || st.size > MAX_FILE) { skipped.push(r); continue; }
      total += st.size; if (total > MAX_SKILL_BYTES || ++count > MAX_SKILL_FILES) throw new Error('skill_too_big');
      files[r] = fs.readFileSync(p, 'utf8');
    }
  };
  walk(dir, '');
  if (!files['SKILL.md']) throw new Error('no_skill_md');
  return { files, skipped };
}
function checkSkill(pkg) {
  if (!pkg || pkg.format !== 'rebel-skill' || typeof pkg.v !== 'number') throw new Error('not_a_skill');
  if (pkg.v > 1) throw new Error('newer_format');
  const k = pkg.skill || {}, f = k.files;
  if (!pkg.meta || !String(k.name || '').trim() || !f || typeof f !== 'object' || typeof f['SKILL.md'] !== 'string') throw new Error('not_a_skill');
  const rels = Object.keys(f);
  if (rels.length > MAX_SKILL_FILES || !rels.every((r) => safeRel(r) && typeof f[r] === 'string') || rels.reduce((n, r) => n + Buffer.byteLength(f[r]), 0) > MAX_SKILL_BYTES) throw new Error('not_a_skill');
  return true;
}
// installs a skill of a package: same name and same content = already there; same name, different content = "<name>-2"
function installSkill(sk, root = skillsDir()) {
  const base = slug(sk.name); let name = base, n = 1;
  for (;;) {
    const dir = path.join(root, name);
    if (!fs.existsSync(dir)) break;
    let same = false; try { same = fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8') === sk.files['SKILL.md']; } catch {}
    if (same) return { id: `user:${name}`, name, already: true };
    name = `${base}-${++n}`;
  }
  const dir = path.join(root, name);
  for (const [rel, txt] of Object.entries(sk.files)) {
    if (!safeRel(rel)) continue;
    const p = path.join(dir, ...rel.split('/'));
    fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, String(txt));
  }
  return { id: `user:${name}`, name, already: false };
}

// ── checking a package that arrives (file or another app): shape, sizes, values ──
const PERMS = ['acceptEdits', 'default', 'plan', 'bypassPermissions'];
function check(pkg) {
  if (!pkg || pkg.format !== FORMAT || typeof pkg.v !== 'number') throw new Error('not_an_agent');
  if (pkg.v > V) throw new Error('newer_format');
  const e = pkg.employee || {};
  if (!String(e.name || '').trim() || !String(e.role || '').trim()) throw new Error('bad_agent');
  if (String(e.prompt || '').length > 200e3 || String(e.pinned || '').length > 10e3 || String(e.notes || '').length > 200e3) throw new Error('bad_agent');
  if (e.permission_mode && !PERMS.includes(e.permission_mode)) throw new Error('bad_agent');
  if (!Array.isArray(pkg.skills || [])) throw new Error('bad_agent');
  for (const sk of pkg.skills || []) { if (!sk || !sk.files || typeof sk.files['SKILL.md'] !== 'string' || !Object.keys(sk.files).every(safeRel)) throw new Error('bad_agent'); }
  return true;
}

module.exports = { FORMAT, V, canon, authorKey, fingerprint, sign, verify, findSecrets, scrub, readSkillFolder, readSkillPack, checkSkill, safeRel, installSkill, check, PERMS, slug };
