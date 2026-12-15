'use strict';
// Custom office looks made with AI: the owner describes the style in words, Claude (the subscription, no tools) answers with a
// palette + font + corner radius + a little extra CSS, and the look is saved on THIS computer (data/themes.json).
// Every office of this app can then pick it, like the built-in looks.
// The CSS is never trusted as it comes: only colors/fonts/sizes, no @import and no url() to anything outside (nothing is loaded from
// the internet); drawings are inline SVG images, cleaned (no scripts, no links); every rule is scoped to html[data-look="<id>"].
// The owner picks how much graphics the look may have (fx): 0 colors only, 1 drawings, 2 light animations, 3 animated scene.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

const VARS = ['bg', 'surface', 'surface2', 'border', 'accent', 'accent-hover', 'accent2', 'on-accent', 'text', 'muted', 'success', 'warning', 'error', 'code'];
const BOARD = ['bd-bg', 'bd-ink', 'bd-frame', 'bd-frame2'];
const BANNED = /url\s*\(|image-set|@import|expression|javascript:|behavior|binding|\\|[<>]|\/\*|\*\//i;

const SCHEMA = {
  type: 'object',
  properties: {
    name: { type: 'string', description: 'Short name of the look (1-3 words), in the language the owner wrote in' },
    mode: { type: 'string', enum: ['light', 'dark'] },
    colors: { type: 'object', properties: Object.fromEntries(VARS.map((k) => [k, { type: 'string' }])), required: VARS },
    board: { type: 'object', properties: Object.fromEntries(BOARD.map((k) => [k, { type: 'string' }])), required: BOARD },
    font: { type: 'string', description: 'CSS font-family stack of fonts installed on Mac and Windows (no web fonts)' },
    radius: { type: 'number', description: 'corner radius in px, 0-20' },
    building: { type: 'string', enum: ['', 'own', 'tower', 'loft', 'house', 'campus'], description: 'the company building of this look (see the COMPANY BUILDING rules)' },
    css: { type: 'string', description: 'extra CSS rules (see the rules about graphics and animation for the allowed level), no @import, no @media' },
  },
  required: ['name', 'mode', 'colors', 'board', 'font', 'radius', 'css'],
};

const GUIDE = `You design a visual theme ("look") for Rebel Company, a web app where a small business owner manages AI employees.
Layout: separate rounded cards on the page background. Left: a column of cards (.sidebar is transparent; the cards are .sidebar-logo, .sidebar-nav .navsec,
.sidebar-agents, .sidebar-user) with .nav-item rows (.nav-item.active); it can shrink to a narrow rail of icons. Top: two cards (.topbar-title = who you are talking
to, .topbar-side = usage and buttons) and pill tabs under them (.tabs). Middle: a centred chat column with message bubbles (.mrow .bubble; the owner's own:
.mrow.me .bubble), day separators (.daysep) and the composer (.comp .in). Right: a task board styled as a real blackboard/whiteboard (.board) with sticky notes
(.board .task). Also: cards (.card), buttons (.btn, .btn-primary, .btn-secondary), chips (.chip, .badge), modals (.modal, .modal-header), inputs, code (code, pre),
headings (h1, h2, h3).
COMPANY BUILDING: the company overview page draws a building: the roof with the company sign (.b2-roof, .b2-sign), the body (.b2-body), one floor per row of
offices (.b2-floor, floor number .b2-fn), each office a room (.b2-room, its own color in var(--rc), .b2-room.open, .b2-room.busy while someone works) with windows
(.b2-wins, .b2-win), people at desks (.b2-desk, .b2-mon), the management on top (.b2-ph), and the ground floor with the door (.b2-lobby, .b2-door), plants
(.b2-plant) and the street (.b2-street). field "building": '' = keep the normal tower; 'loft', 'house' or 'campus' = one of the ready shapes; 'own' = you draw it.
To draw your own (a lighthouse, a ship, a tree house, a space station, a castle...) start EVERY building rule with ".b2-s-own > .b2-tower" (e.g.
".b2-s-own > .b2-tower .b2-roof { ... }"): change the silhouette with clip-path, border-radius, borders and gradients on the roof, body, floors, windows, door and
street; where the graphics level allows it, add parts with ::before / ::after on .b2-tower, .b2-roof, .b2-body and .b2-street (the roof's two pseudo-elements are
an antenna: restyle or hide them). Make it clearly recognisable. Keep the rooms, names, people and buttons readable and clickable: decorate around and behind them,
never cover them, never hide .b2-room, .b2-rooms or .b2-door, and keep the tower within the page width.
Do not narrow the building or the rooms (no width, max-width or padding changes on .b2-tower, .b2-body, .b2-floor, .b2-rooms or .b2-room: office names must fit), leave
the size and shape of .b2-fn alone (it is a thin full-height strip), and give .b2-sign a plain solid background if there is a pattern behind it.
The look is defined by CSS variables (all required, any CSS color):
 bg = page background; surface = panels/cards; surface2 = slightly different panels, hovers; border; accent = main brand color (primary buttons, the owner's bubbles, active items);
 accent-hover = accent a bit darker; accent2 = secondary accent; on-accent = text on accent (must contrast with accent); text = main text; muted = secondary text;
 success, warning, error = status colors; code = color of inline code.
 board: bd-bg = board surface, bd-ink = writing on it, bd-frame and bd-frame2 = the frame.
Rules: text must be readable (contrast at least 4.5:1 against bg and surface; on-accent against accent). mode = light if bg is light, otherwise dark.
font: a font-family stack using fonts present on macOS and Windows (e.g. Georgia, 'Trebuchet MS', 'Courier New', ui-monospace, system-ui), always ending with a generic family.
css: OPTIONAL extra touches that make the look special (glows, letter-spacing, uppercase buttons, borders, gradients made with linear-gradient/radial-gradient, text-shadow, box-shadow).
 Write plain rules like ".btn-primary { box-shadow: 0 0 12px #f0f8; }"; they are scoped to this look automatically. No @import, no @media, no nesting.
 Keep it tasteful and usable: never hide content, never change layout sizes, no animations on text.
 Do not give elements (bubbles, cards, sidebar) a background so different that the --text / --muted colors become unreadable on it: what is inside them uses the variables.
 Do not change the background of .board .task (the sticky notes: their colors carry meaning).`;

// how much graphics the owner allows. Always: as light as possible for the computer, but rich when the owner asks for it.
const ART = `LAYERS you can draw on (all with content: ''; pointer-events: none):
 - BACKGROUND: body::before and body::after with position: fixed; inset: 0; z-index: -1. The main area (.main) is transparent, so this shows behind the chat and pages.
   The sidebar, top bar, composer, board, cards, bubbles and modals are solid surfaces: you may make .sidebar, .topbar and .comp a little see-through
   (background: color-mix(in srgb, var(--surface) 82%, transparent)) so the scene shows through them too. In this layout the visible side and top surfaces are
   the cards .sidebar-logo, .sidebar-nav .navsec, .sidebar-agents, .sidebar-user, .topbar-title, .topbar-side and .comp .in: make those see-through instead.
 - FOREGROUND (over everything except windows and messages): .main::before, .main::after, .sidebar::after with position: fixed; inset: 0; z-index: 900.
   Use it for effects that sit ON the panels: raindrops on glass, snow settling, frost at the edges, light rays, vignette, film grain. Keep it see-through
   (opacity 0.25-0.6, small elements) so everything under it stays readable and clickable.
 DRAWINGS: SVG written inline as url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='...' width='...' height='...'>...</svg>").
   Use single quotes inside the SVG. Tile them with background-size / background-repeat, place them with background-position, stack several in one background-image list.
   You may use <defs>, gradients, <filter>, <g>, <use href='#id'>, opacity, transforms. No external images, no <image>, no <script>, no links, no web fonts.`;
const MOTION = `MOTION TECHNIQUES (pick what fits; combine them for a convincing scene):
 - Animated SVG (SMIL) inside the drawing: <animate attributeName='cy' values='0;240' dur='1.2s' repeatCount='indefinite' begin='-0.4s'/>,
   <animateTransform attributeName='transform' type='translate' .../>, <animate attributeName='opacity' .../>. Give elements different dur and negative begin
   values so they look random. This is the best way to have MANY independent moving things (raindrops, sparks, fireflies, bubbles) at low cost.
 - Seamless scrolling layer: a pseudo-element taller than the screen (e.g. inset: -240px 0 0 0) with a tiled SVG, animated with transform: translateY(240px)
   where 240px is exactly the tile height, linear, infinite: an endless fall with no jump. Two or three such layers at different speeds/sizes/opacity = depth (parallax).
 - CSS @keyframes on pseudo-elements, only on transform and opacity.
 EXAMPLE, rain "done well": background = dark sky gradient + 2-3 tiled rain layers (thin slanted streaks, far ones small/slow/faint, near ones longer/faster)
   scrolling down at different speeds, a soft occasional lightning flash (opacity keyframe, rare); foreground = water drops on the glass over the panels:
   an SVG tile with drops of different sizes (round, with a light highlight and a darker edge), some that appear (opacity) and some that slowly slide
   down leaving a faint trail (SMIL), at different durations so it never looks repeated.`;
const PERF = `PERFORMANCE (always): animate only transform and opacity in CSS (never width, height, top, left, background-position, box-shadow, filter or colors);
 inside SVG animate positions (cx, cy, x, y, transform) and opacity; no blur filters on full-screen layers; will-change: transform only on layers moved with CSS;
 never animate text, clickable controls or anything that changes the layout.`;
const FX = [
  'Graphics level 0 (colors only): no images, no url(), no animations, no ::before/::after decorations. Only colors, gradients, shadows, fonts, borders.',
  `Graphics level 1 (drawings, no motion): static decorations and background/foreground drawings, as rich and pretty as the description asks.\n${ART}\n No animations: no @keyframes and no SMIL in the SVG (simple hover transitions on buttons are fine).`,
  `Graphics level 2 (light animations): drawings as in level 1 plus a few gentle animations: at most 2 animated layers and about 20 SMIL-animated SVG elements in total; durations 3 s or more (raindrops/snow may be faster).\n${ART}\n${MOTION}\n${PERF}`,
  `Graphics level 3 (animated scene): the owner has a fast computer and wants a real, rich, convincing animated scene. Make it elaborate and beautiful:
 several layers with depth, many independent moving elements (SMIL), effects on the panels in the foreground, occasional events (a lightning flash, a shooting star),
 at most 6 CSS-animated layers and about 80 SMIL-animated SVG elements in total.\n${ART}\n${MOTION}\n${PERF}`,
];
const guideFor = (fx) => `${GUIDE}\n${FX[fx] || FX[0]}\nAlways make every visual and animation as light as possible for the computer${fx >= 2 ? ', while doing the effect well' : ''}.`;
const MODELS = ['opus', 'sonnet', 'haiku'];   // Claude Code aliases; '' = the default model of this computer
const FX_LIMIT = [8000, 40000, 60000, 120000];   // size of the extra CSS per level
const SVG_MAX = [0, 10, 14, 24];                  // how many inline drawings
const SVG_SIZE = [0, 12000, 16000, 30000];        // size of each drawing

const exampleOf = (t) => JSON.stringify({ name: t.name, mode: t.mode, colors: t.colors, board: t.board, font: t.font, radius: t.radius, building: t.building, css: t.css });
const recOf = (t) => ({ name: t.name, mode: t.mode, colors: t.colors, board: t.board, font: t.font, radius: t.radius, building: t.building, css: t.css, fx: t.fx });

// ---------- sanitizing ----------
const cleanColor = (v) => { v = String(v || '').trim(); return v.length <= 80 && /^[#a-z0-9(),.%\s/-]+$/i.test(v) && !BANNED.test(v) ? v : ''; };
const cleanFont = (v) => { v = String(v || '').trim().slice(0, 200); return /^[\w\s,'"-]+$/.test(v) ? v : ''; };
function cleanDecls(body) {
  return body.split(';').map((d) => d.trim()).filter((d) => {
    const i = d.indexOf(':'); if (i < 1) return false;
    const prop = d.slice(0, i).trim(), val = d.slice(i + 1).trim();
    return /^-{0,2}[a-z][a-z0-9-]*$/i.test(prop) && val && val.length < 4000 && !BANNED.test(val) && !/[{}]/.test(val);
  }).join('; ');
}
function scopeSel(sel, scope) {
  sel = sel.trim().replace(/\s+/g, ' ');
  if (!sel || sel.length > 200 || /[{}<@\\;]/.test(sel)) return '';
  if (/^:root\b/.test(sel)) return scope + sel.slice(5);
  if (/^html\b/.test(sel)) return scope + sel.slice(4);
  return `${scope} ${sel}`;
}
// an inline SVG drawing: only shapes. Anything that could run code or load something from outside rejects it.
const SVG_BAD = /<script|<foreignobject|<iframe|<image|<audio|<video|<object|<embed|<!entity|<!doctype|<\?xml-stylesheet|\son[a-z]+\s*=|javascript:|data:(?!image\/svg)|@import|(?:xlink:)?href\s*=\s*["']?(?!#)|url\s*\(\s*["']?(?!#)/i;
function cleanSvg(svg, fx = 1) {
  svg = String(svg || '').trim().replace(/^<\?xml[^>]*\?>\s*/i, '');
  if (fx < 2) svg = svg.replace(/<(animate|animateTransform|animateMotion|set)\b[^>]*\/>/gi, '').replace(/<(animate|animateTransform|animateMotion|set)\b[\s\S]*?<\/\1>/gi, '');   // no motion below level 2
  if (svg.length > (SVG_SIZE[fx] || 0) || !/^<svg[\s>]/i.test(svg) || !/<\/svg>\s*$/i.test(svg) || SVG_BAD.test(svg)) return '';
  return svg;
}
// pulls the url("data:image/svg+xml,...") drawings out of the CSS (each replaced by a token), cleaned and re-encoded
function takeSvgs(css, max, fx) {
  const svgs = []; let out = '', i = 0;
  const re = /url\(\s*/gi; let m;
  while ((m = re.exec(css))) {
    let j = m.index + m[0].length, q = css[j] === '"' || css[j] === "'" ? css[j] : '';
    if (q) j++;
    const start = j;
    while (j < css.length && (q ? css[j] !== q : css[j] !== ')')) j++;
    const raw = css.slice(start, j);
    let end = q ? css.indexOf(')', j) : j; if (end < 0) end = css.length;
    let token = 'none';
    const dm = raw.match(/^data:image\/svg\+xml(;charset=[\w-]+|;utf8)?(;base64)?,([\s\S]*)$/i);
    if (dm && svgs.length < max) {
      let svg = '';
      if (dm[2]) { try { svg = Buffer.from(dm[3], 'base64').toString('utf8'); } catch { svg = ''; } }
      else { try { svg = decodeURIComponent(dm[3]); } catch { svg = dm[3].replace(/%[0-9a-f]{2}/gi, (x) => { try { return decodeURIComponent(x); } catch { return x; } }); } }   // a raw "100%" must not throw the drawing away
      svg = cleanSvg(svg.replace(/\\(["'])/g, '$1'), fx);
      if (svg) { token = `__svg${svgs.length}__`; svgs.push(`url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29')}")`); }
    }
    out += css.slice(i, m.index) + token; i = end + 1; re.lastIndex = i;
  }
  return { css: out + css.slice(i), svgs };
}
// extra CSS: top-level rules and @keyframes only; everything prefixed with the look's scope. fx = graphics level allowed.
function scopeCss(css, id, fx = 0) {
  const scope = `html[data-look="${id}"]`;
  css = String(css || '').slice(0, FX_LIMIT[fx] || FX_LIMIT[0]).replace(/\/\*[\s\S]*?\*\//g, '');
  const took = takeSvgs(css, SVG_MAX[fx] || 0, fx); css = took.css;
  if (/url\s*\(|@import|\\|<\//i.test(css)) css = css.replace(/url\s*\([^)]*\)/gi, 'none').replace(/@import[^;]*;?/gi, '').replace(/\\/g, '').replace(/<\//g, '');
  const out = []; let i = 0, rules = 0;
  const block = (from) => {   // index after the matching } of the { at `from`
    let depth = 0;
    for (let j = from; j < css.length; j++) { if (css[j] === '{') depth++; else if (css[j] === '}') { depth--; if (depth === 0) return j + 1; } }
    return css.length;
  };
  while (i < css.length && rules < (fx >= 1 ? 220 : 80)) {
    const open = css.indexOf('{', i); if (open < 0) break;
    const pre = css.slice(i, open).trim(), end = block(open), inner = css.slice(open + 1, end - 1);
    i = end;
    const kf = pre.match(/^@keyframes\s+([\w-]{1,40})$/i);
    if (kf && fx < 2) continue;   // no motion below level 2
    if (kf) {   // keyframes: each step is a selector like "from", "50%"
      const steps = []; let k = 0;
      while (k < inner.length) { const o = inner.indexOf('{', k); if (o < 0) break; const c = inner.indexOf('}', o); if (c < 0) break; const s = inner.slice(k, o).trim(); if (/^(from|to|\d{1,3}(\.\d+)?%)(\s*,\s*(from|to|\d{1,3}(\.\d+)?%))*$/i.test(s)) steps.push(`${s} { ${cleanDecls(inner.slice(o + 1, c))} }`); k = c + 1; }
      if (steps.length) { out.push(`@keyframes ${id}-${kf[1]} { ${steps.join(' ')} }`); rules++; }
      continue;
    }
    if (pre.startsWith('@') || inner.includes('{')) continue;   // @media, @font-face, nesting...: dropped
    const sels = pre.split(',').map((s) => scopeSel(s, scope)).filter(Boolean);
    let decls = cleanDecls(inner);
    if (fx < 2) decls = decls.split('; ').filter((d) => !/^animation/i.test(d)).join('; ');
    decls = decls.replace(/(animation(?:-name)?\s*:\s*)([\w-]+)/gi, (m, a, n) => (/^(none|inherit|initial)$/i.test(n) ? m : `${a}${id}-${n}`));   // its own keyframes
    if (sels.length && decls) { out.push(`${sels.join(', ')} { ${decls}; }`); rules++; }
  }
  return out.join('\n').replace(/__svg(\d+)__/g, (m0, n) => took.svgs[Number(n)] || 'none');
}

function buildCss(t) {
  const scope = `html[data-look="${t.id}"]`;
  const v = VARS.map((k) => (t.colors[k] ? `--${k}: ${t.colors[k]};` : '')).join(' ');
  const acc = t.colors.accent ? `--accent-light: color-mix(in srgb, ${t.colors.accent} 16%, transparent);` : '';
  const b = BOARD.map((k) => (t.board[k] ? `--${k}: ${t.board[k]};` : '')).join(' ');
  const mute = t.board['bd-ink'] ? `--bd-mute: color-mix(in srgb, ${t.board['bd-ink']} 55%, transparent); --bd-line: color-mix(in srgb, ${t.board['bd-ink']} 25%, transparent);` : '';
  return [
    `${scope} { ${v} ${acc} --rad: ${t.radius}px;${t.font ? ` --font: ${t.font};` : ''} }`,
    `${scope} .board { ${b} ${mute} }`,
    scopeCss(t.css, t.id, t.fx),
  ].filter(Boolean).join('\n');
}

function normalize(raw, id) {
  const colors = {}; for (const k of VARS) colors[k] = cleanColor(raw.colors && raw.colors[k]);
  const board = {}; for (const k of BOARD) board[k] = cleanColor(raw.board && raw.board[k]);
  if (!colors.bg || !colors.text || !colors.accent) throw new Error('bad_theme');
  const t = {
    id, name: String(raw.name || 'Custom').replace(/[<>"]/g, '').trim().slice(0, 40) || 'Custom',
    mode: raw.mode === 'light' ? 'light' : 'dark', colors, board,
    font: cleanFont(raw.font), radius: Math.max(0, Math.min(24, Math.round(Number(raw.radius) || 0))),
    fx: Math.max(0, Math.min(3, Math.round(Number(raw.fx) || 0))),
  };
  t.css = String(raw.css || '').slice(0, FX_LIMIT[t.fx]);
  t.building = /\.b2-s-own\b/.test(t.css) ? 'own' : ['tower', 'loft', 'house', 'campus'].includes(raw.building) ? raw.building : '';
  t.sw = [colors.bg, colors.surface || colors.bg, colors.accent, colors.text];
  t.style = buildCss(t);
  return t;
}

module.exports = function makeThemes({ DATA, CLAUDE_BIN }) {
  const FILE = path.join(DATA, 'themes.json');
  const load = () => { try { const a = JSON.parse(fs.readFileSync(FILE, 'utf8')); return Array.isArray(a) ? a : []; } catch { return []; } };
  const save = (a) => { const tmp = `${FILE}.tmp`; fs.writeFileSync(tmp, JSON.stringify(a, null, 1)); fs.renameSync(tmp, FILE); };
  // rebuilt every time: a fix to the sanitizer applies to old looks too
  const list = () => load().map((t) => { try { return { ...normalize(t, t.id), prompt: t.prompt || '', imported: !!t.imported }; } catch { return null; } }).filter(Boolean);
  const has = (id) => /^c[0-9a-f]{8}$/.test(id) && load().some((t) => t.id === id);

  function ask(prompt, fx, model) {
    return new Promise((ok, ko) => {
      const args = ['-p', '--output-format', 'json', '--no-session-persistence', '--tools', '', '--json-schema', JSON.stringify(SCHEMA), '--append-system-prompt', guideFor(fx)];
      if (MODELS.includes(model)) args.push('--model', model);
      const env = { ...process.env }; for (const k of Object.keys(env)) if (/^CLAUDE(CODE|_CODE_ENTRYPOINT|_CODE_SSE|_CODE_SESSION)/.test(k)) delete env[k];
      const child = spawn(CLAUDE_BIN, args, { cwd: DATA, env, stdio: ['pipe', 'pipe', 'pipe'] });
      let out = '', err = '';
      const to = setTimeout(() => { try { child.kill('SIGKILL'); } catch {} }, 600000);   // a rich animated scene can take a few minutes
      child.stdout.on('data', (d) => { out += d; }); child.stderr.on('data', (d) => { err += d; });
      child.on('error', (e) => { clearTimeout(to); ko(e); });
      child.on('close', () => {
        clearTimeout(to);
        try {
          const j = JSON.parse(out);
          if (j.is_error) return ko(new Error(String(j.result || 'error').slice(0, 300)));
          const s = j.structured_output || JSON.parse(String(j.result || '').replace(/^```(json)?|```$/g, ''));
          ok(s);
        } catch { ko(new Error((err || out || 'no answer').trim().slice(-300))); }
      });
      child.stdin.on('error', () => {});
      child.stdin.end(prompt);
    });
  }

  async function generate(description, baseId, fxWanted, model) {
    const desc = String(description || '').trim().slice(0, 2000);
    if (!desc) throw new Error('empty');
    const base = baseId ? load().find((t) => t.id === baseId) : null;
    const prompt = base
      ? `Change this existing look as the owner asks, keeping what they do not mention.\nCurrent look: ${exampleOf(base)}\n\nThe owner asks: ${desc}`
      : `Create a new look. The owner describes it like this:\n${desc}`;
    const fx = fxWanted === undefined || fxWanted === null || fxWanted === '' ? (base ? Number(base.fx) || 0 : 0) : Math.max(0, Math.min(3, Math.round(Number(fxWanted) || 0)));
    const raw = await ask(prompt, fx, model);
    raw.fx = fx;
    const all = load();
    const id = base ? base.id : `c${crypto.randomBytes(4).toString('hex')}`;
    const t = normalize(raw, id);
    const rec = { id, ...recOf(t), prompt: base ? `${base.prompt || ''}\n+ ${desc}`.trim().slice(-4000) : desc, created: base ? base.created : new Date().toISOString(), updated: new Date().toISOString() };
    const i = all.findIndex((x) => x.id === id);
    if (i >= 0) all[i] = rec; else all.push(rec);
    save(all);
    return { ...t, prompt: rec.prompt };
  }
  // a look file shared by someone else (made with "Export"): checked exactly like an AI answer, saved as a new look of this app
  function importLook(raw) {
    if (!raw || typeof raw !== 'object' || raw.rebel_company_look !== 1) throw new Error('not_a_look');
    const id = `c${crypto.randomBytes(4).toString('hex')}`;
    const t = normalize(raw, id);
    const all = load();
    const names = new Set(all.map((x) => x.name.toLowerCase()));
    let name = t.name, n = 2; while (names.has(name.toLowerCase())) name = `${t.name} ${n++}`;
    all.push({ id, ...recOf(t), name, prompt: String(raw.prompt || '').slice(0, 4000), imported: true, created: new Date().toISOString(), updated: new Date().toISOString() });
    save(all);
    return { ...t, name };
  }
  // what goes into a shared file: the look only (no ids, no dates)
  function exportLook(id) {
    const t = load().find((x) => x.id === id); if (!t) return null;
    return { rebel_company_look: 1, name: t.name, mode: t.mode, fx: Number(t.fx) || 0, colors: t.colors, board: t.board, font: t.font, radius: t.radius, building: t.building || '', css: t.css, prompt: t.prompt || '' };
  }
  function remove(id) { const all = load(); const n = all.filter((t) => t.id !== id); if (n.length === all.length) return false; save(n); return true; }
  function rename(id, name) { const all = load(); const t = all.find((x) => x.id === id); if (!t) return false; t.name = String(name || '').replace(/[<>"]/g, '').trim().slice(0, 40) || t.name; save(all); return true; }

  return { list, has, generate, remove, rename, importLook, exportLook };
};
module.exports.scopeCss = scopeCss;
module.exports.normalize = normalize;
