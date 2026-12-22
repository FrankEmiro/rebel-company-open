'use strict';
// Antigravity CLI engine (`agy`, Google): finding the program, its state, the files and flags of one wake-up.
// The owner installs it and signs in from their own terminal: the app never touches the account.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile } = require('child_process');

function bin() {
  const exe = process.platform === 'win32' ? 'agy.exe' : 'agy';
  const dirs = [path.join(os.homedir(), '.local', 'bin'), ...String(process.env.PATH || '').split(path.delimiter)];
  if (process.platform === 'win32' && process.env.LOCALAPPDATA) dirs.push(path.join(process.env.LOCALAPPDATA, 'agy', 'bin'));
  for (const c of [process.env.AGY_BIN, ...dirs.filter(Boolean).map((d) => path.join(d, exe))]) if (c && fs.existsSync(c)) return c;
  return null;
}

const ask = (b, args) => new Promise((ok) => execFile(b, args, { timeout: 30000 }, (err, out) => ok(err ? '' : String(out))));
let seen = { t: 0, v: null };
// installed / signed in / models: kept for a minute (each question starts the program)
async function status(fresh) {
  const b = bin();
  if (!b) return { installed: false };
  if (!fresh && seen.v && Date.now() - seen.t < 60e3) return seen.v;
  const [version, login] = await Promise.all([ask(b, ['--version']), ask(b, ['login', '--status'])]);
  const signed = /^signed in/i.test(login.trim());
  const models = signed ? (await ask(b, ['models'])).split('\n').map((l) => l.split('\t')).filter((x) => x.length === 2).map(([id, name]) => ({ id: id.trim(), name: name.trim() })) : [];
  seen = { t: Date.now(), v: { installed: true, path: b, version: version.trim(), signed_in: signed, models } };
  return seen.v;
}

// What the employee may do, as permission rules for this run only. Deny wins over allow; anything else would need
// an answer and in a wake-up there is nobody to give it, so agy refuses it.
function settings({ edit, allowed, denied, folders, readable, helpers, own, mcpOn = [], mcpOff = [], skillsOff = [] }) {
  const cmd = (list) => list.map((a) => (a.match(/^Bash\((.+):\*\)$/) || [])[1]).filter(Boolean).map((c) => `command(${c})`);
  const allow = [...helpers.map((h) => `command(node ${h})`), ...cmd(allowed), ...readable.map((d) => `read_file(${d})`)];
  if (allowed.includes('Bash')) allow.push('command(*)');
  if (allowed.includes('WebFetch')) allow.push('read_url(*)');
  if (edit) allow.push(...folders.map((d) => `write_file(${d})`));
  allow.push(...mcpOn.map((s) => `mcp(${s.name}/*)`));
  // no ticked server = all closed; otherwise the unticked ones are closed one by one (deny wins over allow)
  const deny = [...cmd(denied), ...(mcpOn.length ? mcpOff.map((s) => `mcp(${s.name}/*)`) : ['mcp(*)']), ...skillsOff.map((k) => `read_file(${k.dir})`), 'execute_url(*)', edit ? `write_file(${own})` : 'write_file(*)'];
  return { agentMode: '', toolPermission: 'request-review', permissions: { allow, deny } };
}

const TOOLS = ['view_file', 'list_dir', 'grep_search', 'find_by_name', 'write_to_file', 'replace_file_content', 'multi_replace_file_content', 'run_command', 'command_status', 'send_command_input'];

// The employee's instructions are a custom agent kept in a folder of the app, added to the workspace: nothing is
// written into the employee's working folder. A conversation keeps the instructions it was born with.
function writeAgent(dir, system, { web }) {
  const d = path.join(dir, '.agents', 'agents');
  fs.mkdirSync(d, { recursive: true });
  const tools = web ? [...TOOLS, 'read_url_content', 'search_web'] : TOOLS;
  fs.writeFileSync(path.join(d, 'rcemp.md'), `---\nname: rcemp\ndescription: office employee\nmainAgent: true\ntools:\n${tools.map((t) => `  - ${t}`).join('\n')}\n---\n${system}\n`);
}

function args({ prompt, dir, rules, edit, model, effort, conversation }) {
  return ['--output-format', 'stream-json', '--no-server', '--disable-slash-commands', '--agent', 'rcemp', '--add-dir', dir, '--settings', JSON.stringify(rules),
    ...(edit ? ['--mode', 'accept-edits'] : []), ...(model ? ['--model', model] : []), ...(effort && !model ? ['--effort', effort] : []),
    ...(conversation ? ['--conversation', conversation] : []), '-p', prompt];
}

const WRITES = /^(write_file|write_to_file|replace_file_content|multi_replace_file_content|sed_file)$/;
// a tool step, in words and with the file it changed (if any)
function toolStep(s) {
  const p = (s.tool_info && s.tool_info.parameters) || {};
  const file = p.Path || p.TargetFile || p.AbsolutePath || '';
  return { name: s.tool_name, brief: String(p.CommandLine || file || p.Query || p.SearchPath || p.DirectoryPath || p.Url || ''), written: WRITES.test(s.tool_name) ? String(file) : '',
    command: String(p.CommandLine || ''), error: s.state === 'ERROR' ? String((s.tool_info && s.tool_info.error && s.tool_info.error.message) || 'error') : '' };
}

module.exports = { bin, status, settings, writeAgent, args, toolStep };
