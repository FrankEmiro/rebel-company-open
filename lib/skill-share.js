'use strict';
// A collection of skills often keeps rules and scripts that all its skills read (../../references/rules.md, ../../scripts/x.py).
// One skill installed alone would miss them: here the files it cites are found, put in its own _shared folder, and its links are corrected.
const path = require('path').posix;
const TEXT = /\.(md|txt|py|js|mjs|sh|json|ya?ml|csv|html|toml)$/i, SKIP = /(^|\/)(\.[^/]*|SKILL\.md|README[^/]*|CHANGELOG[^/]*|CLAUDE\.md|AGENTS\.md|tests?|evals?)(\/|$)/i;
const MAX_FILES = 60, MAX_BYTES = 1.5e6, MAX_ONE = 2e5, DEPTH = 4, HOME = '_shared';

// own: Map(repo path → Buffer) of the skill's files; files: every file of the project; pre: 'skills/name/'; get(path) → Buffer
async function share({ own, files, pre, get }) {
  const out = new Map(), left = []; if (!pre) return { shared: out, left };
  const size = new Map(files.map((f) => [f.path, f.size || 0])), dirs = new Set(['']);
  for (const p of size.keys()) for (let d = path.dirname(p); d !== '.'; d = path.dirname(d)) dirs.add(d);
  const wantable = (p) => size.has(p) && !p.startsWith(pre) && TEXT.test(p) && !SKIP.test(p);
  const norm = (from, rel) => { const x = path.normalize(path.join(from || '.', rel)); return x === '.' ? '' : x.startsWith('..') ? null : x.replace(/\/$/, ''); };
  const cited = (p, text) => {
    const found = new Set(), at = path.dirname(p) === '.' ? '' : path.dirname(p), add = (x) => { if (x !== null && wantable(x)) { found.add(x); return true; } return false; };
    if (!/\.(py|js|mjs)$/i.test(p)) for (const m of text.matchAll(/[\w.-]+(?:\/[\w.-]+)*/g)) {
      const tok = m[0].replace(/[.-]+$/, ''); if (!TEXT.test(tok)) continue;
      const here = norm(at, tok); if (size.has(here)) { add(here); continue; }   // next to the file that cites it
      if (tok.startsWith('../')) { add(norm(pre, tok)); continue; }
      if (tok.includes('/')) add(tok) || add(tok.slice(tok.indexOf('/') + 1));   // from the root of the project, also written as $ROOT/file
    }
    if (p.endsWith('.py')) for (const m of text.matchAll(/^\s*(?:from|import)\s+(\w+)|["'](\w+)["']/gm)) {   // a script brings the package it loads
      const d = m[1] || m[2]; if (dirs.has(d)) for (const q of size.keys()) if (path.dirname(q) === d && q.endsWith('.py')) add(q);
    }
    return found;
  };
  let bytes = 0, turn = new Set();
  for (const [p, buf] of own) if (TEXT.test(p)) for (const x of cited(p, buf.toString('utf8'))) turn.add(x);
  for (let n = 0; turn.size && n < DEPTH; n++) {
    const take = [];
    for (const p of turn) {
      const s = size.get(p); if (out.has(p)) continue;
      if (s > MAX_ONE || out.size + take.length >= MAX_FILES || bytes + s > MAX_BYTES) { left.push(p); continue; }
      bytes += s; take.push(p);
    }
    const got = await each(take, get); turn = new Set();
    take.forEach((p, i) => out.set(p, got[i]));
    take.forEach((p, i) => { for (const x of cited(p, got[i].toString('utf8'))) if (!out.has(x)) turn.add(x); });
  }
  for (const p of turn) if (!out.has(p)) left.push(p);
  if (out.size) for (const [p, buf] of own) {   // the links of the skill's own pages now point inside it
    if (!p.endsWith('.md')) continue;
    const at = path.dirname(p), to = (x) => path.join(path.relative(at, pre.slice(0, -1)) || '.', HOME, x);
    const text = buf.toString('utf8').replace(/\$\{CLAUDE_PLUGIN_ROOT\}/g, '${CLAUDE_SKILL_DIR}/' + HOME)
      .replace(/(\$\{CLAUDE_SKILL_DIR\}\/|(?<![\w./]))((?:\.\.\/)+(?:[\w.-]+(?:\/[\w.-]+)*)?|(?:\.\.\/)+\.\.)/g, (all, root, tok) => {
        const tail = /[.-]*$/.exec(tok.replace(/\.\.$/, ''))[0], rel = tail ? tok.slice(0, -tail.length) : tok;
        for (const base of root ? [pre] : [at, pre]) {
          const x = norm(base, rel); if (x === null || (x + '/').startsWith(pre)) continue;
          if (out.has(x) || (dirs.has(x) && [...out.keys()].some((q) => !x || q.startsWith(x + '/')))) return root ? root + path.join(HOME, x) + tail : to(x) + tail;
        }
        return all;
      });
    own.set(p, Buffer.from(text));
  }
  return { shared: out, left: [...new Set(left)] };
}
async function each(list, fn, n = 6) {   // a few downloads together
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, list.length) }, async () => { while (i < list.length) { const k = i++; out[k] = await fn(list[k]); } }));
  return out;
}
module.exports = { share, each, HOME };
