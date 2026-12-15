'use strict';
// Modules: a ".rebel-module" file is a signed bundle of CONTENT (skills, ready-made employees, project templates) and, optionally,
// of CODE (a plugin: server.js / client.js / client.css, see lib/plugins.js). Content goes through the same preview-and-approve
// windows as any other import. Code is installed ONLY if the signing key is a trusted publisher (lib/trusted-publishers.json). The file is signed by its publisher (Ed25519, same as .rebel-agent); a paid module reaches the
// buyer as a personal file (licensee + optional expiry inside the signature), so the file itself is the licence.
const fs = require('fs');
const path = require('path');
const APK = require('./agentpack');

const FORMAT = 'rebel-module', V = 1;
const ID_RE = /^[a-z0-9][a-z0-9-]{1,47}$/;
const MAX_TOTAL = 20e6, MAX_SKILLS = 40, MAX_AGENTS = 20, MAX_PROJECTS = 20;
const CODE_FILES = ['server.js', 'client.js', 'client.css'], MAX_CODE = 1.5e6;
const normFp = (f) => String(f || '').replace(/\s+/g, '').toLowerCase();
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) && !isNaN(Date.parse(s));

function skillMeta(files) {
  const fm = (String(files['SKILL.md'] || '').match(/^---\r?\n([\s\S]*?)\r?\n---/) || [])[1] || '';
  const g = (k) => ((fm.match(new RegExp(`^${k}:[ \\t]*(.*)$`, 'm')) || [])[1] || '').trim().replace(/^["']|["']$/g, '');
  return { name: g('name'), description: g('description') };
}

// shape, sizes and values of a module that arrives (throws Error with a short code)
function check(pkg) {
  if (!pkg || pkg.format !== FORMAT || typeof pkg.v !== 'number') throw new Error('not_a_module');
  if (pkg.v > V) throw new Error('newer_format');
  if (JSON.stringify(pkg).length > MAX_TOTAL) throw new Error('too_big');
  const m = pkg.meta || {};
  if (!ID_RE.test(String(m.id || '')) || !String(m.name || '').trim() || !String(m.version || '').trim()) throw new Error('bad_module');
  if (m.expires && !isDate(m.expires)) throw new Error('bad_module');
  const sk = pkg.skills || [], ag = pkg.agents || [], pj = pkg.projects || [];
  if (!Array.isArray(sk) || !Array.isArray(ag) || !Array.isArray(pj) || sk.length > MAX_SKILLS || ag.length > MAX_AGENTS || pj.length > MAX_PROJECTS) throw new Error('bad_module');
  const code = pkg.code;
  if (code !== undefined) {
    if (!code || typeof code !== 'object' || Array.isArray(code)) throw new Error('bad_module');
    const ks = Object.keys(code);
    if (!ks.length || !ks.every((k) => CODE_FILES.includes(k) && typeof code[k] === 'string' && code[k].length <= MAX_CODE)) throw new Error('bad_module');
  }
  if (m.provides !== undefined && (!Array.isArray(m.provides) || m.provides.length > 30 || !m.provides.every((x) => ID_RE.test(String(x))))) throw new Error('bad_module');
  if (!sk.length && !ag.length && !pj.length && !(code && Object.keys(code).length)) throw new Error('empty_module');
  const seen = new Set();
  for (const s of sk) {
    if (!s || !ID_RE.test(String(s.slug || '')) || seen.has(s.slug) || !s.files || typeof s.files !== 'object') throw new Error('bad_module');
    seen.add(s.slug);
    const names = Object.keys(s.files);
    if (!names.length || names.length > 30 || !names.every((n) => /^[\w][\w./ -]*$/.test(n) && !n.split('/').some((x) => !x || x === '.' || x === '..') && typeof s.files[n] === 'string' && s.files[n].length <= 400e3)) throw new Error('bad_module');
    const sm = skillMeta(s.files);
    if (!sm.name || !sm.description) throw new Error('bad_module');
  }
  for (const a of ag) APK.check(a);
  for (const p of pj) { const j = p && p.project; if (!p || p.format !== 'rebel-project' || !j || !String(j.name || '').trim() || !Array.isArray(j.steps) || j.steps.length > 40) throw new Error('bad_module'); }
  return true;
}

// what the owner sees before installing (also: whether the file is trustworthy and valid today)
function inspect(pkg, { known = [], trusted = [] } = {}) {
  check(pkg);
  const v = APK.verify(pkg), m = pkg.meta;
  const expired = !!(m.expires && m.expires < new Date().toISOString().slice(0, 10));
  return {
    id: m.id, name: String(m.name), version: String(m.version), description: String(m.description || '').slice(0, 600),
    publisher: String((m.author && m.author.name) || ''), fingerprint: v.fingerprint || '', signed: !!v.signed, ok: !!v.ok,
    known: !!(v.fingerprint && known.includes(v.fingerprint)),
    code: Object.keys(pkg.code || {}), provides: (m.provides || []).map(String), trusted: !!(v.fingerprint && trusted.map(normFp).includes(normFp(v.fingerprint))), licensee: String(m.licensee || ''), expires: m.expires || '', expired,
    skills: (pkg.skills || []).map((s) => ({ slug: s.slug, ...skillMeta(s.files) })),
    agents: (pkg.agents || []).map((a) => ({ name: a.employee.name, role: a.employee.role })),
    projects: (pkg.projects || []).map((p) => ({ name: p.project.name, steps: p.project.steps.length })),
  };
}

const recFile = (DATA, id) => path.join(DATA, 'modules', `${id}.json`);
function installed(DATA) {
  let n = []; try { n = fs.readdirSync(path.join(DATA, 'modules')).filter((f) => f.endsWith('.json')); } catch {}
  return n.map((f) => { try { return JSON.parse(fs.readFileSync(path.join(DATA, 'modules', f), 'utf8')); } catch { return null; } }).filter(Boolean);
}

// installs the content: skills into the app's own skills folder; employees and projects go to the inbox windows (the owner decides there)
function install(pkg, { DATA, agentReceive, projectReceive, trusted = [] }) {
  const info = inspect(pkg, { known: [], trusted });
  if (!info.signed || !info.ok) throw new Error('bad_signature');
  if (info.expired) throw new Error('expired');
  if (info.code.length && !info.trusted) throw new Error('untrusted_code');   // code runs on this computer: only from publishers the app trusts
  const prev = (() => { try { return JSON.parse(fs.readFileSync(recFile(DATA, info.id), 'utf8')); } catch { return null; } })();
  const mine = new Set((prev && prev.skills) || []);
  const done = { skills: [], skipped: [], agents: 0, projects: 0 };
  for (const s of pkg.skills || []) {
    const target = path.join(DATA, 'skills', s.slug);
    if (fs.existsSync(target)) { if (!mine.has(s.slug)) { done.skipped.push(s.slug); continue; } fs.rmSync(target, { recursive: true, force: true }); }   // an update only replaces what this same module put there
    fs.mkdirSync(target, { recursive: true });
    for (const [rel, text] of Object.entries(s.files)) {
      const dest = path.join(target, rel);
      if (!path.resolve(dest).startsWith(path.resolve(target) + path.sep)) continue;
      fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, text);
    }
    fs.writeFileSync(path.join(target, '.source.json'), JSON.stringify({ module: info.id, version: info.version, publisher: info.publisher, installed: new Date().toISOString() }, null, 1));
    done.skills.push(s.slug);
  }
  const from = `${info.name} ${info.version}`;
  const same = !!(prev && prev.version === info.version);   // the same version again: skills are refreshed, the inbox is not filled twice
  if (!same) {
    for (const a of pkg.agents || []) { agentReceive(a, from, ''); done.agents++; }
    for (const p of pkg.projects || []) { projectReceive(p, from, ''); done.projects++; }
  }
  fs.mkdirSync(path.join(DATA, 'modules'), { recursive: true });
  if (info.code.length) { fs.mkdirSync(path.join(DATA, 'plugins', info.id), { recursive: true }); fs.writeFileSync(path.join(DATA, 'plugins', info.id, 'module.json'), JSON.stringify(pkg)); }   // the whole signed file: it is verified again at every start
  fs.writeFileSync(recFile(DATA, info.id), JSON.stringify({ id: info.id, name: info.name, version: info.version, publisher: info.publisher, fingerprint: info.fingerprint, code: info.code.length > 0, provides: info.provides, licensee: info.licensee, expires: info.expires, skills: done.skills.concat([...mine].filter((x) => !done.skills.includes(x) && fs.existsSync(path.join(DATA, 'skills', x)))), agents: done.agents, projects: done.projects, installed: (prev && prev.installed) || new Date().toISOString(), updated: new Date().toISOString() }, null, 1));
  done.code = info.code.length > 0;
  return done;
}

// publisher side: builds and signs a module from a folder (module.json + skills/<slug>/… + agents/*.rebel-agent + projects/*.rebel-project)
function build(dir, key, opts = {}) {
  const j = JSON.parse(fs.readFileSync(path.join(dir, 'module.json'), 'utf8'));
  const pkg = { format: FORMAT, v: V, meta: { id: j.id, name: j.name, version: j.version, description: j.description || '', created: new Date().toISOString(), author: { name: opts.publisher || j.publisher || '', key: key.pub } }, skills: [], agents: [], projects: [] };
  if (Array.isArray(j.provides) && j.provides.length) pkg.meta.provides = j.provides.map(String);
  const pd = path.join(dir, 'plugin');
  if (fs.existsSync(pd)) { const code = {}; for (const f of CODE_FILES) { const fp = path.join(pd, f); if (fs.existsSync(fp)) code[f] = fs.readFileSync(fp, 'utf8'); } if (Object.keys(code).length) pkg.code = code; }
  if (opts.licensee) pkg.meta.licensee = opts.licensee;
  if (opts.expires) pkg.meta.expires = opts.expires;
  const sd = path.join(dir, 'skills');
  if (fs.existsSync(sd)) for (const n of fs.readdirSync(sd)) { const p = path.join(sd, n); if (fs.statSync(p).isDirectory()) pkg.skills.push({ slug: n, files: APK.readSkillFolder(p) }); }
  for (const [sub, ext, field] of [['agents', '.rebel-agent', 'agents'], ['projects', '.rebel-project', 'projects']]) {
    const d = path.join(dir, sub);
    if (fs.existsSync(d)) for (const n of fs.readdirSync(d).sort()) if (n.endsWith(ext)) pkg[field].push(JSON.parse(fs.readFileSync(path.join(d, n), 'utf8')));
  }
  check(pkg);
  pkg.sig = APK.sign(pkg, key);
  return pkg;
}

module.exports = { FORMAT, V, check, inspect, install, installed, build, ID_RE, normFp };
