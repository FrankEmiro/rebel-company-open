'use strict';
// Installs OpenCode inside data/tools without npm (the packaged app ships Node only): takes the official
// program for this computer from the npm registry, checks its fingerprint and unpacks it with the system tar.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFile } = require('child_process');

const REG = () => process.env.OFFICE_NPM_REGISTRY || 'https://registry.npmjs.org';
const get = async (url) => {
  const r = await fetch(url, { signal: AbortSignal.timeout(10 * 60e3) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r;
};
const run = (cmd, args, opts) => new Promise((ok, no) => execFile(cmd, args, { timeout: 120000, ...opts }, (err, out, er) => (err ? no(new Error(String(er || err.message).trim().slice(-300))) : ok(out))));

module.exports = async function installOpenCode(DATA) {
  const win = process.platform === 'win32';
  const tools = path.join(DATA, 'tools'), tmp = path.join(tools, 'download');
  // the same two places where the npm install put it (see ocBin in server.js)
  const target = win ? path.join(tools, 'node_modules', 'opencode-ai', 'bin', 'opencode.exe') : path.join(tools, 'node_modules', '.bin', 'opencode');
  const base = `opencode-${win ? 'windows' : process.platform}-${process.arch}`;
  const names = process.arch === 'x64' ? [base, `${base}-baseline`] : [base];   // baseline: processors without AVX2
  const { version } = await (await get(`${REG()}/opencode-ai/latest`)).json();
  let last;
  for (const name of names) {
    try {
      const { dist } = await (await get(`${REG()}/${name}/${version}`)).json();
      const buf = Buffer.from(await (await get(dist.tarball)).arrayBuffer());
      if (`sha512-${crypto.createHash('sha512').update(buf).digest('base64')}` !== dist.integrity) throw new Error('the downloaded file does not match its fingerprint');
      fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
      fs.writeFileSync(path.join(tmp, 'pkg.tgz'), buf);
      await run('tar', ['-xzf', 'pkg.tgz'], { cwd: tmp });
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.rmSync(target, { force: true });
      fs.copyFileSync(path.join(tmp, 'package', 'bin', win ? 'opencode.exe' : 'opencode'), target);
      fs.chmodSync(target, 0o755);
      await run(target, ['--version'], { env: { ...process.env, OPENCODE_DISABLE_AUTOUPDATE: '1' } });
      fs.rmSync(tmp, { recursive: true, force: true });
      return target;
    } catch (e) { last = e; fs.rmSync(target, { force: true }); }
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  throw last;
};
