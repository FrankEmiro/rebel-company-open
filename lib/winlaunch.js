'use strict';
// Windows version of the "Phone" button: no bash there, so the employee's session is opened by a small Node launcher
// (arguments are passed as an array, so spaces and quotes in paths or in the briefing cannot break anything) started by a .cmd in a new console window.
const fs = require('fs');

function launcherSource({ cwd, claude, args, promptFile, env, hidden, exitFile }) {
  const j = (x) => JSON.stringify(String(x));
  return [
    "const { spawnSync } = require('child_process'), fs = require('fs');",
    `try { process.chdir(${j(cwd)}); } catch (e) { console.log(String(e)); }`,
    `Object.assign(process.env, ${JSON.stringify(env)});`,
    `const prompt = fs.readFileSync(${j(promptFile)}, 'utf8');`,
    `const r = spawnSync(${j(claude)}, [${args.map(j).join(', ')}, '--append-system-prompt', prompt], { stdio: 'inherit' });`,
    "if (r.error) console.log(String(r.error));",
    hidden ? `try { fs.writeFileSync(${j(exitFile || '')}, r.error ? 'Claude Code could not start: ' + r.error.message : 'Claude Code closed (exit code ' + r.status + ').'); } catch {} process.exit(0);` : "console.log('\\nClosed. Press Enter to close this window.'); process.stdin.resume(); process.stdin.once('data', () => process.exit(0));", '',
  ].join('\n');
}

// writes <base>.js and <base>.cmd; returns the .cmd path (to run with: cmd /c start "" <cmd>)
function writeWindowsLauncher(base, opts, nodeExe) {
  fs.writeFileSync(`${base}.js`, launcherSource({ ...opts, exitFile: `${base}.exit.log` }));
  fs.writeFileSync(`${base}.cmd`, `@echo off\r\ntitle Rebel Company\r\n"${nodeExe}" "${base}.js"\r\n`);
  return `${base}.cmd`;
}
// Shells for the commands of the chat on Windows. Claude Code there runs commands with Git Bash when it is installed, otherwise
// with PowerShell, so the employees write one or the other: Git Bash when found and the command does not look like PowerShell, else PowerShell.
// Never C:\Windows\System32\bash.exe (that is WSL: another file system, another PATH).
let gbCache = null;
function findGitBash() {
  if (gbCache && fs.existsSync(gbCache)) return gbCache;   // only a found one is remembered: Git may be installed later
  const path = require('path'), os = require('os'), { execFileSync } = require('child_process');
  const c = [];
  const fromWhere = (exe) => { try { return execFileSync('where', [exe], { windowsHide: true, timeout: 5000 }).toString().split(/\r?\n/).map((x) => x.trim()).filter(Boolean); } catch { return []; } };
  if (process.env.CLAUDE_CODE_GIT_BASH_PATH) c.push(process.env.CLAUDE_CODE_GIT_BASH_PATH);
  try { const v = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.claude', 'settings.json'), 'utf8')).env; if (v && v.CLAUDE_CODE_GIT_BASH_PATH) c.push(v.CLAUDE_CODE_GIT_BASH_PATH); } catch {}
  for (const g of fromWhere('git')) c.push(path.join(path.dirname(g), '..', 'bin', 'bash.exe'), path.join(path.dirname(g), 'bash.exe'), path.join(path.dirname(g), '..', '..', 'bin', 'bash.exe'));
  try {   // the Git for Windows installer writes where it went
    const out = execFileSync('reg', ['query', 'HKLM\\SOFTWARE\\GitForWindows', '/v', 'InstallPath'], { windowsHide: true, timeout: 5000 }).toString();
    const m = out.match(/InstallPath\s+REG_SZ\s+(.+)/); if (m) c.push(path.join(m[1].trim(), 'bin', 'bash.exe'));
  } catch {}
  for (const v of ['ProgramFiles', 'ProgramW6432', 'ProgramFiles(x86)']) if (process.env[v]) c.push(path.join(process.env[v], 'Git', 'bin', 'bash.exe'));
  if (process.env.LOCALAPPDATA) c.push(path.join(process.env.LOCALAPPDATA, 'Programs', 'Git', 'bin', 'bash.exe'));
  c.push(path.join(os.homedir(), 'scoop', 'apps', 'git', 'current', 'bin', 'bash.exe'));
  for (const x of fromWhere('bash')) c.push(x);
  gbCache = c.map((x) => path.normalize(x)).find((x) => !/\\(system32|windowsapps)\\/i.test(x) && fs.existsSync(x)) || null;
  return gbCache;
}
function findPowerShell() {
  const path = require('path'), { execFileSync } = require('child_process');
  try { const p7 = execFileSync('where', ['pwsh'], { windowsHide: true, timeout: 5000 }).toString().split(/\r?\n/)[0].trim(); if (p7 && fs.existsSync(p7)) return p7; } catch {}
  const p5 = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  return fs.existsSync(p5) ? p5 : 'powershell.exe';
}
const looksPowerShell = (cmd) => /(^|[\s;|({])(Set-Location|Get-|Set-|New-|Remove-|Copy-|Move-|Test-|Invoke-|Start-|Stop-|Write-|Out-|Select-|Where-Object|ForEach-Object|Import-|Export-|Expand-Archive|Compress-Archive)\w*|\$env:|\$PSScriptRoot|\[System\.|\$\w+\s*=\s*@?\(/i.test(cmd);
// which shell runs this command: { kind: 'bash' | 'powershell', exe }
function pickShell(cmd) {
  const bash = findGitBash();
  if (bash && !looksPowerShell(cmd)) return { kind: 'bash', exe: bash };
  return { kind: 'powershell', exe: findPowerShell() };
}
const psq = (x) => `'${String(x).replace(/'/g, "''")}'`;
// PowerShell 5 reads a .ps1 without BOM in the old code page: write it with the BOM, and print in UTF-8
function writePs1(file, lines) { fs.writeFileSync(file, '\ufeff' + ['[Console]::OutputEncoding = [System.Text.Encoding]::UTF8', '$OutputEncoding = [System.Text.Encoding]::UTF8', ...lines, ''].join('\r\n')); return file; }
// args to run a command and get its output (Run here)
function runArgs(sh, cmd, cwd, file) {
  if (sh.kind === 'bash') return ['-c', cmd];
  writePs1(file, [`Set-Location -LiteralPath ${psq(cwd)}`, cmd, 'if ($LASTEXITCODE) { exit $LASTEXITCODE }']);
  return ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', file];
}

// a command from the chat, opened in a new console window (it stays open, for keyboard input and to read the output)
// writes the script and <base>.cmd; returns the .cmd path (to run with: cmd /c start "" <cmd>)
function writeShellLauncher(base, { sh, cwd, command, done = '--- Done. You can keep typing here, or close the window. ---' }) {
  let line;
  if (sh.kind === 'bash') {
    const q = (x) => `'${String(x).replace(/'/g, `'\\''`)}'`;
    fs.writeFileSync(`${base}.sh`, [`cd ${q(cwd.replace(/\\/g, '/'))} || exit 1`, command, '', 'echo', `echo ${q(done)}`, 'exec bash -i', ''].join('\n'));
    line = `"${sh.exe}" "${base.replace(/\\/g, '/')}.sh"`;
  } else {
    writePs1(`${base}.ps1`, [`Set-Location -LiteralPath ${psq(cwd)}`, command, "Write-Host ''", `Write-Host ${psq(done)}`]);
    line = `"${sh.exe}" -NoProfile -ExecutionPolicy Bypass -NoExit -File "${base}.ps1"`;
  }
  fs.writeFileSync(`${base}.cmd`, `@echo off\r\nchcp 65001 >nul\r\ntitle Rebel Company\r\n${line}\r\n`);
  return `${base}.cmd`;
}
module.exports = { launcherSource, writeWindowsLauncher, findGitBash, findPowerShell, looksPowerShell, pickShell, runArgs, writeShellLauncher };
