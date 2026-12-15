#!/usr/bin/env node
'use strict';
// Creates a separate working copy of a repository (git worktree) on its own branch for an employee.
//   node bin/new-worktree.js /path/to/repo /path/to/new-folder branch-name [starting-branch=master]
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const [repo, dir, branch, base = 'master'] = process.argv.slice(2);
if (!repo || !dir || !branch) { console.error('Usage: node bin/new-worktree.js <repo> <folder> <branch> [base]'); process.exit(2); }
if (fs.existsSync(dir)) { console.error(`The folder already exists: ${dir}`); process.exit(1); }
execFileSync('git', ['-C', repo, 'worktree', 'add', '-b', branch, dir, base], { stdio: 'inherit' });
const nm = path.join(repo, 'node_modules');
if (fs.existsSync(nm)) { fs.symlinkSync(nm, path.join(dir, 'node_modules')); console.log('node_modules linked to the main copy'); }
console.log(`Working copy ready: ${dir} (branch ${branch}, started from ${base})`);
