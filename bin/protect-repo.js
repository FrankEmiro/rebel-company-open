#!/usr/bin/env node
'use strict';
// Protects a repository from the office's employees: no commits on master/main and no push by them.
// It only applies when the OFFICE_EMPLOYEE variable is set (the office's jobs set it): your own commands are unaffected.
//   node bin/protect-repo.js /path/to/repo        (install)        node bin/protect-repo.js --remove /path/to/repo
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const MARK = '# office-guard';
const LEGACY_MARK = '# rebel-office-guard';   // hooks installed by earlier versions are still recognised as ours
const isOurs = (txt) => !!txt && (txt.includes(MARK) || txt.includes(LEGACY_MARK));
const HOOKS = {
  'pre-commit': `#!/bin/sh
${MARK}
if [ -n "$OFFICE_EMPLOYEE" ]; then
  b=$(git rev-parse --abbrev-ref HEAD 2>/dev/null)
  case "$b" in master|main) echo "Rebel Company: employees cannot commit on '$b'. Work on your own branch." >&2; exit 1;; esac
fi
exit 0
`,
  'pre-push': `#!/bin/sh
${MARK}
if [ -n "$OFFICE_EMPLOYEE" ]; then echo "Rebel Company: employees cannot push. The owner does it." >&2; exit 1; fi
exit 0
`,
  // git >= 2.28: blocks ANY way of moving master/main (commit, merge, branch -f, update-ref...)
  'reference-transaction': `#!/bin/sh
${MARK}
if [ "$1" = "prepared" ] && [ -n "$OFFICE_EMPLOYEE" ]; then
  while read old new ref; do
    case "$ref" in refs/heads/master|refs/heads/main) echo "Rebel Company: employees cannot modify '$ref'." >&2; exit 1;; esac
  done
fi
exit 0
`,
};

function main() {
  const remove = process.argv.includes('--remove');
  const repo = process.argv.filter((a) => !a.startsWith('--')).slice(2)[0];
  if (!repo) { console.error('Usage: node bin/protect-repo.js [--remove] /path/to/repo'); process.exit(2); }
  const common = execFileSync('git', ['-C', repo, 'rev-parse', '--git-common-dir']).toString().trim();
  const hooksDir = path.join(path.isAbsolute(common) ? common : path.join(repo, common), 'hooks');
  fs.mkdirSync(hooksDir, { recursive: true });
  for (const [name, body] of Object.entries(HOOKS)) {
    const f = path.join(hooksDir, name);
    const cur = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
    if (remove) { if (isOurs(cur)) { fs.rmSync(f); console.log(`removed ${name}`); } continue; }
    if (cur && !isOurs(cur)) { console.error(`A different ${name} hook already exists: leaving it alone (${f}).`); process.exitCode = 1; continue; }
    fs.writeFileSync(f, body, { mode: 0o755 });
    console.log(`installed ${name}`);
  }
}
main();
