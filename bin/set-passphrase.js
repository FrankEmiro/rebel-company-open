#!/usr/bin/env node
'use strict';
// Sets (or changes) the access passphrase used when Rebel Company runs on a server (OFFICE_HOST).
// Usage:  node bin/set-passphrase.js            (asks twice, nothing is shown on screen)
//         echo "the passphrase" | node bin/set-passphrase.js --stdin     (for scripts)
// Changing it logs out every browser. Data folder: OFFICE_DATA, else ./data.
const path = require('path');
const access = require('../lib/access');
const DATA = process.env.OFFICE_DATA || path.join(__dirname, '..', 'data');

function ask(q) {
  return new Promise((resolve) => {
    process.stdout.write(q);
    const stdin = process.stdin; let s = '';
    stdin.setRawMode(true); stdin.resume(); stdin.setEncoding('utf8');
    const on = (c) => {
      for (const ch of c) {
        if (ch === '\u0003') { process.stdout.write('\n'); process.exit(130); }
        if (ch === '\r' || ch === '\n') { stdin.setRawMode(false); stdin.pause(); stdin.removeListener('data', on); process.stdout.write('\n'); return resolve(s); }
        if (ch === '\u007f') s = s.slice(0, -1); else s += ch;
      }
    };
    stdin.on('data', on);
  });
}

(async () => {
  let pass;
  if (process.argv.includes('--stdin')) {
    pass = await new Promise((r) => { let t = ''; process.stdin.setEncoding('utf8'); process.stdin.on('data', (d) => { t += d; }); process.stdin.on('end', () => r(t.replace(/\r?\n$/, ''))); });
  } else {
    if (!process.stdin.isTTY) { console.error('Run it in a terminal, or use --stdin.'); process.exit(1); }
    pass = await ask(`New passphrase (at least ${access.MIN_LEN} characters): `);
    const again = await ask('Repeat it: ');
    if (pass !== again) { console.error('The two passphrases are different. Nothing changed.'); process.exit(1); }
  }
  try { access.setPassphrase(DATA, pass); } catch (e) { console.error(e.message); process.exit(1); }
  console.log('Passphrase saved. Every browser must log in again.');
})();
