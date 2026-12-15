#!/usr/bin/env node
// Used by the launchers.  node bin/open-when-ready.js [url]            waits until the office answers, then opens the browser (macOS, Windows, Linux)
//                         node bin/open-when-ready.js --check [url]    exit code 0 if the office is already answering
const http = require('http'), { spawn } = require('child_process');
const check = process.argv[2] === '--check', url = (check ? process.argv[3] : process.argv[2]) || 'http://localhost:4377/';
let tries = 0;
const open = () => {
  const [cmd, args] = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['xdg-open', [url]];
  try { spawn(cmd, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref(); } catch {}
};
const probe = () => {
  const r = http.get(url, (res) => { res.resume(); if (!check) open(); process.exit(0); });
  r.on('error', () => { if (check || ++tries > 90) process.exit(1); setTimeout(probe, 1000); });
  r.setTimeout(2000, () => r.destroy());
};
probe();
