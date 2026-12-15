// Where the employees really worked: the files they created or changed, read from the Claude Code session history.
const fs = require('fs');
const path = require('path');
const os = require('os');

const WRITERS = new Set(['Write', 'Edit', 'MultiEdit', 'NotebookEdit', 'write', 'edit', 'patch']);
const fileOf = (name, input) => (WRITERS.has(name) && input ? String(input.file_path || input.notebook_path || input.filePath || '') : '');

// temporary files, hidden folders (notes, settings, keys) and dependencies are not "work"
const TMP = [...new Set([os.tmpdir(), '/tmp', '/private/tmp', '/var/folders', '/private/var/folders'].map((d) => path.resolve(d)))];
const noise = (p, keep) => {
  if (!path.isAbsolute(p)) return true;
  if (p.split(/[\\/]/).some((s) => s.startsWith('.') || s === 'node_modules' || s === '__pycache__')) return true;
  if (keep && (p === keep || p.startsWith(keep + path.sep))) return false;   // a project kept inside the temporary folder (tests)
  return TMP.some((d) => p.startsWith(d + path.sep));
};

// reads a session file from a byte offset, in chunks (some are hundreds of MB): returns the files written and the new offset
function scan(file, from, hit) {
  return new Promise((done) => {
    let size; try { size = fs.statSync(file).size; } catch { return done(from); }
    let at = from > size ? 0 : from, rest = [];
    if (at >= size) return done(at);
    const marks = [Buffer.from('"file_path"'), Buffer.from('"notebook_path"')];
    const take = (line) => {
      if (!marks.some((m) => line.includes(m))) return;
      let e; try { e = JSON.parse(line.toString('utf8')); } catch { return; }
      const c = e.type === 'assistant' && e.message && e.message.content;
      if (!Array.isArray(c)) return;
      for (const b of c) { const p = b.type === 'tool_use' ? fileOf(b.name, b.input) : ''; if (p) hit(p, e.timestamp || ''); }
    };
    const s = fs.createReadStream(file, { start: at, end: size - 1, highWaterMark: 1 << 20 });
    s.on('data', (d) => {
      let i, a = 0;
      while ((i = d.indexOf(10, a)) >= 0) {
        const line = rest.length ? Buffer.concat([...rest, d.subarray(a, i)]) : d.subarray(a, i);
        rest = []; at += line.length + 1; a = i + 1;
        take(line);
      }
      if (a < d.length) rest.push(d.subarray(a));
    });
    s.on('end', () => done(at));
    s.on('error', () => done(at));
  });
}

// the session file and those of its sub-agents
function sessionFiles(file) {
  const dir = path.join(file.replace(/\.jsonl$/, ''), 'subagents');
  let sub = []; try { sub = fs.readdirSync(dir).filter((n) => n.endsWith('.jsonl')).map((n) => path.join(dir, n)); } catch {}
  return [file, ...sub];
}

module.exports = { fileOf, noise, scan, sessionFiles };
