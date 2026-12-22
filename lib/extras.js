'use strict';
// The tools (MCP servers) and skills the owner has installed for the engines other than Claude Code. Each engine
// has its own: an employee gets only the ones ticked in their profile, nothing by default. Read only: the owner's
// installations are never changed. Ids are "mcp:<name>" and "skill:<name>".
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const CODEX = require('./codex');

const home = (...p) => path.join(os.homedir(), ...p);
const MCP_NAME = /^[\w-]{1,64}$/;
// JSON with comments and trailing commas (opencode.jsonc)
const jsonc = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (m, s) => s || '').replace(/("(?:\\.|[^"\\])*")|,(?=\s*[}\]])/g, (m, s) => s || '')); } catch { return {}; } };

let codexSeen = { key: '', v: [] };
function codexMcp() {
  const bin = CODEX.bin();
  if (!bin) return [];
  let key = ''; try { key = String(fs.statSync(path.join(CODEX.ownerHome(), 'config.toml')).mtimeMs); } catch { return []; }
  if (codexSeen.key === key) return codexSeen.v;
  try {
    const list = JSON.parse(execFileSync(bin, ['mcp', 'list', '--json'], { timeout: 15000, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
    codexSeen = { key, v: list.filter((s) => s.enabled !== false && s.transport).map((s) => ({ name: s.name, def: s.transport })) };
  } catch { return []; }
  return codexSeen.v;
}
function mcpServers(engine) {
  let list = [];
  if (engine === 'codex') list = codexMcp();
  if (engine === 'antigravity') list = Object.entries(jsonc(home('.gemini', 'config', 'mcp_config.json')).mcpServers || {}).filter(([, d]) => d && !d.disabled).map(([name, def]) => ({ name, def }));
  if (engine === 'opencode') {
    const dir = path.join(process.env.XDG_CONFIG_HOME || home('.config'), 'opencode'), all = {};
    for (const f of ['opencode.json', 'opencode.jsonc']) { const m = jsonc(path.join(dir, f)).mcp || {}; Object.assign(all, m.servers || m); }
    list = Object.entries(all).filter(([, d]) => d && typeof d === 'object' && d.type && d.enabled !== false && !d.disabled).map(([name, def]) => ({ name, def }));
  }
  return list.filter((s) => MCP_NAME.test(s.name)).map((s) => ({ ...s, id: `mcp:${s.name}` }));
}

// where each engine looks for skills; "shared" is the folder all three read
const SKILL_DIRS = {
  codex: () => [path.join(CODEX.ownerHome(), 'skills')],
  antigravity: () => [home('.gemini', 'config', 'skills'), home('.gemini', 'antigravity-cli', 'skills'), home('.gemini', 'skills')],
  opencode: () => [path.join(process.env.XDG_CONFIG_HOME || home('.config'), 'opencode', 'skills')],
};
const SHARED = () => home('.agents', 'skills');
// where a skill the owner imports for that engine goes (the first folder that engine reads)
const skillRoot = (engine) => (SKILL_DIRS[engine] ? SKILL_DIRS[engine]()[0] : '');
function skills(engine) {
  if (!SKILL_DIRS[engine]) return [];
  const seen = new Map();
  for (const root of [...SKILL_DIRS[engine](), SHARED()]) {
    let names = []; try { names = fs.readdirSync(root); } catch { continue; }
    for (const d of names) {
      if (d.startsWith('.')) continue;
      const dir = path.join(root, d);
      let txt; try { txt = fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8'); } catch { continue; }
      const fm = (txt.match(/^---\r?\n([\s\S]*?)\r?\n---/) || [])[1] || '';
      const get = (k) => {
        const m = fm.match(new RegExp('^' + k + ':[ \\t]*(.*)((?:\\r?\\n(?:[ \\t]+.*)?)*)', 'm')); if (!m) return '';
        const v = /^[>|][+-]?\s*$/.test(m[1].trim()) || !m[1].trim() ? m[2].replace(/\s+/g, ' ') : m[1];   // description written on more lines
        return v.trim().replace(/^["']|["']$/g, '');
      };
      const name = get('name') || d;
      if (!seen.has(name)) seen.set(name, { id: `skill:${name}`, name, description: get('description').slice(0, 200), dir, shared: root === SHARED() });
    }
  }
  return [...seen.values()];
}

// what one employee has (on) and has not (off) of what is installed for their engine
function forEmployee(emp) {
  const want = new Set(String(emp.extras || '').split(',').filter(Boolean));
  const split = (all) => ({ on: all.filter((x) => want.has(x.id)), off: all.filter((x) => !want.has(x.id)) });
  return { mcp: split(mcpServers(emp.engine)), skills: split(skills(emp.engine)) };
}
const clean = (v) => [...new Set(String(v || '').split(',').map((x) => x.trim()).filter((x) => /^(mcp|skill):[^,]{1,100}$/.test(x)))].slice(0, 200).join(',');

module.exports = { mcpServers, skills, skillRoot, forEmployee, clean };
