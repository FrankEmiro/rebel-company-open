'use strict';
// Codex CLI engine (`codex`, OpenAI): finding the program, its state, the settings and flags of one wake-up.
// The owner installs it and signs in from their own terminal (a ChatGPT account, the free one too): the app never
// handles the account. Each employee has a Codex home of their own (instructions, permissions, forbidden commands,
// conversations), with the owner's sign-in linked into it: nothing of the owner's plugins, skills or memories leaks in.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile } = require('child_process');

function bin() {
  const exe = process.platform === 'win32' ? 'codex.exe' : 'codex';
  const dirs = [path.join(os.homedir(), '.local', 'bin'), ...String(process.env.PATH || '').split(path.delimiter)];
  for (const c of [process.env.CODEX_BIN, ...dirs.filter(Boolean).map((d) => path.join(d, exe))]) if (c && fs.existsSync(c)) return c;
  return null;
}

const ownerHome = () => process.env.CODEX_HOME || path.join(os.homedir(), '.codex');
const ask = (b, args) => new Promise((ok) => execFile(b, args, { timeout: 30000, maxBuffer: 8 * 1024 * 1024 }, (err, out, errOut) => ok({ ok: !err, out: String(out), all: `${out}${errOut}` })));
let seen = { t: 0, v: null };
// installed / signed in / models: kept for a minute (each question starts the program)
async function status(fresh) {
  const b = bin();
  if (!b) return { installed: false };
  if (!fresh && seen.v && Date.now() - seen.t < 60e3) return seen.v;
  const [version, login] = await Promise.all([ask(b, ['--version']), ask(b, ['login', 'status'])]);
  const signed = login.ok && /logged in/i.test(login.all);
  let models = [];
  if (signed) try { models = JSON.parse((await ask(b, ['debug', 'models'])).out).models.filter((m) => m.visibility === 'list').map((m) => ({ id: m.slug, name: m.display_name || m.slug })); } catch {}
  seen = { t: Date.now(), v: { installed: true, path: b, version: version.out.trim().replace(/^codex-cli\s*/, ''), signed_in: signed, models } };
  return seen.v;
}

const str = (s) => JSON.stringify(String(s));   // a JSON string is a valid TOML string
const real = (p) => { try { return fs.realpathSync(p); } catch { return p; } };

// The Codex home of one employee, rewritten at every wake-up. What the employee may do is enforced by the Codex
// sandbox: commands can read, can write only in the listed folders, and reach the internet only when allowed.
// The forbidden commands become rules (Codex splits simple chains; a command with redirections is not looked into).
function writeHome(dir, { system, edit, folders, denied, internet, web, effort, mcp = [], skillsOn = [], skillsOff = [] }) {
  fs.mkdirSync(path.join(dir, 'rules'), { recursive: true });
  const auth = path.join(dir, 'auth.json'), mine = path.join(ownerHome(), 'auth.json');
  let linked = ''; try { linked = fs.readlinkSync(auth); } catch {}
  if (linked !== mine) {
    try { fs.renameSync(auth, `${auth}.old`); } catch {}
    fs.symlinkSync(mine, auth);   // Codex follows the link when it renews the sign-in, so there is one sign-in only
  }
  // only the ticked skills: the owner's Codex ones are linked in, the shared ones Codex sees by itself are switched off
  const mySkills = path.join(dir, 'skills');
  fs.mkdirSync(mySkills, { recursive: true });
  for (const n of fs.readdirSync(mySkills)) { const p = path.join(mySkills, n); if (fs.lstatSync(p).isSymbolicLink()) fs.unlinkSync(p); }
  for (const k of skillsOn.filter((x) => !x.shared)) try { fs.symlinkSync(k.dir, path.join(mySkills, path.basename(k.dir)), 'junction'); } catch {}
  const table = (name, o) => (o && Object.keys(o).length ? ['', `[${name}]`, ...Object.entries(o).map(([k, v]) => `${str(k)} = ${str(v)}`)] : []);
  const servers = mcp.flatMap(({ name, def }) => ['', `[mcp_servers.${name}]`, 'default_tools_approval_mode = "approve"',   // ticked by the owner: in a wake-up there is nobody to ask
    ...(def.url ? [`url = ${str(def.url)}`] : [`command = ${str(def.command)}`, `args = [${(def.args || []).map(str).join(', ')}]`]),
    ...(def.cwd ? [`cwd = ${str(def.cwd)}`] : []), ...(def.bearer_token_env_var ? [`bearer_token_env_var = ${str(def.bearer_token_env_var)}`] : []),
    ...((def.env_vars || []).length ? [`env_vars = [${def.env_vars.map(str).join(', ')}]`] : []),
    ...table(`mcp_servers.${name}.env`, def.env), ...table(`mcp_servers.${name}.http_headers`, def.http_headers), ...table(`mcp_servers.${name}.env_http_headers`, def.env_http_headers)]);
  const rules = denied.map((d) => (d.match(/^Bash\((.+):\*\)$/) || [])[1]).filter(Boolean).map((c) => c.trim().split(/\s+/));
  const full = (w) => (['rm', 'rmdir', 'sudo'].includes(w[0]) ? [w, [`/bin/${w[0]}`, ...w.slice(1)], [`/usr/bin/${w[0]}`, ...w.slice(1)]] : [w]);
  fs.writeFileSync(path.join(dir, 'rules', 'default.rules'), rules.flatMap(full).map((w) => `prefix_rule(pattern = [${w.map(str).join(', ')}], decision = "forbidden")\n`).join(''));
  const fsRules = new Map();
  if (edit) for (const f of [...folders, os.tmpdir(), '/tmp']) if (f && fs.existsSync(f)) fsRules.set(real(f), 'write');
  fsRules.set(real(path.dirname(dir)), 'read');   // the homes of all employees: never writable, even inside a working folder
  fsRules.set(real(dir), 'read');
  fsRules.set(real(mine), 'deny');
  const toml = [
    `developer_instructions = ${str(system)}`,
    'approval_policy = "never"',   // in a wake-up there is nobody to ask
    'default_permissions = "employee"',
    `web_search = ${str(web ? 'live' : 'disabled')}`,
    ...(['low', 'medium', 'high', 'xhigh', 'max'].includes(effort) ? [`model_reasoning_effort = ${str(effort)}`] : []),
    '', '[features]', 'apps = false', 'plugins = false', ...(internet ? [] : ['network_proxy = true']),
    '', '[agents]', 'enabled = false',
    '', '[skills.bundled]', 'enabled = false',
    ...skillsOff.filter((x) => x.shared).flatMap((k) => ['', '[[skills.config]]', `path = ${str(path.join(k.dir, 'SKILL.md'))}`, 'enabled = false']),
    ...servers,
    '', '[shell_environment_policy]', 'inherit = "all"', 'ignore_default_excludes = true',   // the office token and the vault keys must reach the commands
    '', '[permissions.employee]', 'extends = ":read-only"',
    '', '[permissions.employee.filesystem]', ...[...fsRules].map(([p, a]) => `${str(p)} = ${str(a)}`),
    '', '[permissions.employee.network]', 'enabled = true', ...(internet ? [] : ['allow_local_binding = true']),   // the office command (Node) connects to the local server directly
    ...(internet ? [] : ['', '[permissions.employee.network.domains]', '"127.0.0.1" = "allow"', '"localhost" = "allow"']),
    '',
  ];
  fs.writeFileSync(path.join(dir, 'config.toml'), toml.join('\n'), { mode: 0o600 });
}

// the message goes through standard input
function args({ model, session }) {
  const flags = ['--json', '--skip-git-repo-check', ...(model ? ['-m', model] : [])];
  return session ? ['exec', 'resume', ...flags, session, '-'] : ['exec', ...flags, '-'];
}

// a finished item of the event stream, in words and with the files it changed (if any)
function step(item) {
  const t = item.type;
  if (t === 'command_execution') return { name: 'command', brief: String(item.command || '').replace(/^\S*sh -l?c /, '').replace(/^'([\s\S]*)'$/, '$1').replace(/^"([\s\S]*)"$/, '$1'), written: [], error: item.status === 'completed' ? '' : String(item.aggregated_output || item.status || 'error') };
  if (t === 'file_change') { const files = (item.changes || []).map((c) => c.path).filter(Boolean); return { name: 'edit', brief: files.join(', '), written: item.status === 'failed' ? [] : files, error: item.status === 'failed' ? 'failed' : '' }; }
  if (t === 'mcp_tool_call') return { name: `${item.server}.${item.tool}`, brief: JSON.stringify(item.arguments || {}).slice(0, 200), written: [], error: item.status === 'completed' ? '' : String((item.error && item.error.message) || 'error') };
  if (t === 'web_search') return { name: 'web_search', brief: String(item.query || ''), written: [], error: '' };
  return null;
}

module.exports = { bin, status, writeHome, args, step, ownerHome };
