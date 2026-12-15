#!/usr/bin/env node
'use strict';
// Publisher tool: builds and signs a .rebel-module file from a folder.
//   node bin/make-module.js <folder> --key <author-key.json> [--publisher "Name"] [--licensee "Buyer"] [--expires 2027-12-31] [-o out.rebel-module]
// Folder: module.json {id,name,version,description}, skills/<slug>/SKILL.md…, agents/*.rebel-agent, projects/*.rebel-project
const fs = require('fs'), path = require('path');
const M = require('../lib/modules');
const a = process.argv.slice(2), opt = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : ''; };
const dir = a[0];
if (!dir || dir.startsWith('-') || !opt('--key')) { console.error('usage: node bin/make-module.js <folder> --key <author-key.json> [--publisher "Name"] [--licensee "Buyer"] [--expires YYYY-MM-DD] [-o out.rebel-module]'); process.exit(2); }
try {
  const key = JSON.parse(fs.readFileSync(opt('--key'), 'utf8'));
  if (!key.pub || !key.priv) throw new Error('the key file needs pub and priv');
  const pkg = M.build(path.resolve(dir), key, { publisher: opt('--publisher'), licensee: opt('--licensee'), expires: opt('--expires') });
  const out = opt('-o') || `${pkg.meta.id}-${pkg.meta.version}${pkg.meta.licensee ? '-' + pkg.meta.licensee.toLowerCase().replace(/[^a-z0-9]+/g, '-') : ''}.rebel-module`;
  fs.writeFileSync(out, JSON.stringify(pkg));
  console.log(`${out}: ${pkg.skills.length} skills, ${pkg.agents.length} employees, ${pkg.projects.length} projects`);
} catch (e) { console.error('error: ' + e.message); process.exit(1); }
