// The company as a real 3D building (overview). Loaded only when the owner picks the 3D view.
// Uses three.js (MIT, bundled in ./three). No network, no build step.
import * as THREE from './three/three.module.min.js';
import { OrbitControls } from './three/OrbitControls.min.js';
import { Stage, INK, BODY, TOP, lookOf, person as figure, ring as floorRing, chair, desk, screens, plant, shelf, sofa, rug, lowTables, meetingTable, globes, hanging, pouf, trolley, kitchen, skirting, windowAt, pictureAt, pinboardAt, glowing as fill, lamps } from './office3d-studio.js';
import { createRain, createPuddles } from './office3d-rain.js';

const RW = 4.4, RD = 5, FH = 3.1, SLAB = 0.2;   // room width, depth, floor height, slab thickness
const SHIRTS = ['#38bdf8', '#f472b6', '#facc15', '#4ade80', '#fb923c', '#a78bfa', '#e2e8f0', '#f87171'];   // each person's shirt leans a little towards one of these
const SCREEN_TINTS = [0x38bdf8, 0x34d399, 0xfbbf24, 0xa78bfa, 0xf472b6, 0x60a5fa];
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

let _ask = null;
function askTex() {   // an amber bubble with an exclamation mark: this person waits for the owner
  if (_ask) return _ask;
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#f59e0b'; x.strokeStyle = '#ffffff'; x.lineWidth = 7; x.beginPath(); x.arc(64, 54, 44, 0, 7); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(50, 94); x.lineTo(64, 118); x.lineTo(78, 94); x.fill();
  x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(57, 27, 14, 34, 7); x.fill(); x.beginPath(); x.arc(64, 74, 8, 0, 7); x.fill();
  _ask = new THREE.CanvasTexture(c); _ask.colorSpace = THREE.SRGBColorSpace; _ask.userData.shared = true; return _ask;
}
// The sign of a room seen from afar: only the name, large, and two counters (green = at work, amber = waiting for the owner)
function farTexture(name, working, asks, open) {
  const w = 640, h = 112, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.textBaseline = 'middle';
  const dots = []; if (asks) dots.push([asks, '#f59e0b']); if (working) dots.push([working, '#16a34a']);
  const R = 33, side = dots.length * (R * 2 + 10), room = w - 48 - side; let fs = 68; const f = () => { x.font = `700 ${fs}px Inter, system-ui, sans-serif`; };
  f(); while (x.measureText(name).width > room && fs > 46) { fs -= 2; f(); }
  let t = name; if (x.measureText(t).width > room) { while (x.measureText(t + '…').width > room && t.length > 2) t = t.slice(0, -1); t = t.trim() + '…'; }
  const tw = x.measureText(t).width, bw = tw + side + 48, x0 = (w - bw) / 2;
  x.fillStyle = asks ? 'rgba(69,39,4,.92)' : open ? 'rgba(15,23,42,.84)' : 'rgba(51,65,85,.66)'; x.beginPath(); x.roundRect(x0, 8, bw, h - 16, 30); x.fill();
  if (asks) { x.strokeStyle = '#f59e0b'; x.lineWidth = 5; x.stroke(); }
  x.fillStyle = open || asks ? '#fff' : '#e2e8f0'; x.textAlign = 'left'; x.fillText(t, x0 + 24, h / 2 + 3);
  let cx = x0 + 24 + tw + 12 + R; x.textAlign = 'center';
  for (const [n, col] of dots) { x.fillStyle = col; x.beginPath(); x.arc(cx, h / 2, R, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '800 44px Inter, system-ui, sans-serif'; x.fillText(n > 9 ? '9+' : String(n), cx, h / 2 + 3); cx += R * 2 + 10; }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
}
function tagTexture(name) {   // the name of a person, as wide as the name
  const c = document.createElement('canvas'); let x = c.getContext('2d'); const f = '600 40px Inter, system-ui, sans-serif'; x.font = f; let t = name; while (x.measureText(t).width > 260 && t.length > 3) t = t.slice(0, -2) + '…';
  c.width = Math.ceil(x.measureText(t).width) + 36; c.height = 60; x = c.getContext('2d'); x.fillStyle = 'rgba(15,23,42,.74)'; x.beginPath(); x.roundRect(1, 1, c.width - 2, 58, 24); x.fill(); x.fillStyle = '#fff'; x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, c.width / 2, 32);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
let _bub = null;
function bubbleTex() {   // one shared texture: a round speech bubble with three dots
  if (_bub) return _bub;
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.strokeStyle = '#334155'; x.lineWidth = 6; x.beginPath(); x.roundRect(8, 14, 112, 72, 30); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(44, 84); x.lineTo(34, 112); x.lineTo(68, 86); x.fill();
  x.fillStyle = '#475569'; for (const dx of [38, 64, 90]) { x.beginPath(); x.arc(dx, 50, 8, 0, 7); x.fill(); }
  _bub = new THREE.CanvasTexture(c); _bub.colorSpace = THREE.SRGBColorSpace; _bub.userData.shared = true; return _bub;
}
function labelTexture(lines, { fg = '#fff', bg = 'rgba(15,23,42,.78)', w = 512, h = 128, font = 600 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  if (bg) { x.fillStyle = bg; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 28); x.fill(); }
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
  const n = lines.length;
  lines.forEach((l, i) => {
    const size = i === 0 ? (n > 1 ? 54 : 62) : 34;
    x.font = `${i === 0 ? 700 : font} ${size}px Inter, system-ui, sans-serif`;
    let t = String(l); while (x.measureText(t).width > w - 40 && t.length > 3) t = t.slice(0, -2);
    if (t !== String(l)) t += '…';
    x.globalAlpha = i === 0 ? 1 : 0.8;
    x.fillText(t, w / 2, h * ((i + 1) / (n + 1)) + (n > 1 ? 2 : 0));
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const sprite = (tex, width, ratio) => {
  // labels and bubbles live on layer 1 and are drawn in a second pass after the depth buffer is cleared: nothing in the scene can ever cover them
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }));
  s.layers.set(1); s.renderOrder = 10; s.scale.set(width, width * ratio, 1); return s;
};
const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);


// Small procedural textures (drawn once, shared, 128-256 px): they add grain and weave to the materials without any file to download
const _tx = {};
function procTex(kind) {
  if (_tx[kind]) return _tx[kind];
  const N = kind === 'wood' || kind === 'floor' || kind === 'tiles' ? 256 : 128, c = document.createElement('canvas'); c.width = c.height = N;
  const x = c.getContext('2d'); let seed = hash(kind) || 1; const rnd = () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822519) >>> 0) / 4294967296);
  const dots = (n, a, sz = 1) => { for (let i = 0; i < n; i++) { x.fillStyle = rnd() < 0.5 ? `rgba(0,0,0,${a * rnd()})` : `rgba(255,255,255,${a * rnd()})`; x.fillRect(rnd() * N, rnd() * N, sz, sz); } };
  if (kind === 'wood') {   // planks of a different tone, long grain, cathedral figures, knots and pores; seamless in both directions
    x.fillStyle = '#e9e4dc'; x.fillRect(0, 0, N, N); const bh = N / 8;
    for (let r = 0; r < 8; r++) { x.fillStyle = `rgba(${rnd() < 0.5 ? '70,40,10' : '255,240,220'},${0.05 + rnd() * 0.1})`; x.fillRect(0, r * bh, N, bh); }
    for (let i = 0; i < 150; i++) { const y0 = rnd() * N, amp = 0.6 + rnd() * 3, f = 1 + Math.floor(rnd() * 3), ph = rnd() * 6.28; x.strokeStyle = `rgba(70,35,5,${0.04 + rnd() * 0.11})`; x.lineWidth = 0.4 + rnd() * 1.2; x.beginPath(); for (let t = 0; t <= N; t += 6) { const yy = y0 + Math.sin(t / N * 6.2832 * f + ph) * amp; t ? x.lineTo(t, yy) : x.moveTo(t, yy); } x.stroke(); }
    for (let i = 0; i < 5; i++) { const cx = 30 + rnd() * (N - 60), cy = 20 + rnd() * (N - 40); for (let k = 1; k < 7; k++) { x.strokeStyle = `rgba(70,35,5,${0.05 + rnd() * 0.07})`; x.lineWidth = 0.8; x.beginPath(); x.ellipse(cx, cy, 14 * k + rnd() * 6, 2.2 * k, 0, 0, 6.2832); x.stroke(); } }
    for (let i = 0; i < 2; i++) { const cx = 40 + rnd() * (N - 80), cy = 30 + rnd() * (N - 60); for (let k = 1; k < 6; k++) { x.strokeStyle = `rgba(50,25,0,${0.35 - k * 0.04})`; x.lineWidth = 1.2; x.beginPath(); x.ellipse(cx, cy, 2 + k * 2.4, 1.6 + k * 1.5, 0, 0, 6.2832); x.stroke(); } x.fillStyle = 'rgba(40,20,0,0.35)'; x.beginPath(); x.ellipse(cx, cy, 3, 2, 0, 0, 6.2832); x.fill(); }
    for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(50,25,0,${0.1 + rnd() * 0.18})`; x.fillRect(rnd() * N, rnd() * N, 2 + rnd() * 5, 1); }
    x.fillStyle = 'rgba(0,0,0,0.22)'; for (let r = 0; r < 8; r++) x.fillRect(0, r * bh, N, 1);
  } else if (kind === 'floor') {   // wooden planks: 4 rows, staggered seams, a different tone and grain for each plank
    x.fillStyle = '#ece7df'; x.fillRect(0, 0, N, N); const h = N / 4;
    for (let r = 0; r < 4; r++) {
      const cut = 40 + rnd() * (N - 80); for (const [a, b] of [[0, cut], [cut, N]]) { x.fillStyle = `rgba(${rnd() < 0.5 ? '60,30,0' : '255,245,230'},${0.06 + rnd() * 0.1})`; x.fillRect(a, r * h, b - a, h); }
      for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(60,30,0,${0.04 + rnd() * 0.09})`; x.lineWidth = 0.5 + rnd(); const yy = r * h + 3 + rnd() * (h - 6); x.beginPath(); x.moveTo(0, yy); x.bezierCurveTo(N * 0.3, yy + (rnd() - 0.5) * 3, N * 0.6, yy + (rnd() - 0.5) * 3, N, yy); x.stroke(); }
      for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(50,25,0,0.18)'; x.fillRect(rnd() * N, r * h + 2 + rnd() * (h - 4), 2 + rnd() * 5, 1); }
      x.fillStyle = 'rgba(0,0,0,0.32)'; x.fillRect(0, r * h, N, 1.5); x.fillRect(cut, r * h, 1.5, h); x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(0, r * h + 1.5, N, 1);
    }
  } else if (kind === 'tiles') {   // roof tiles in staggered rows with a shadow under each row
    x.fillStyle = '#e4e4e4'; x.fillRect(0, 0, N, N); const rh = N / 4, tw = N / 4;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const ox = (r % 2) * tw / 2 + c * tw; x.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,255,255'},${0.04 + rnd() * 0.1})`; x.fillRect(ox - tw / 2 + 1, r * rh, tw - 1, rh); x.fillRect(ox + N - tw / 2 + 1, r * rh, tw - 1, rh);
      x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(ox, r * rh, 1.5, rh); x.fillRect(ox - N, r * rh, 1.5, rh); x.fillRect(ox + N, r * rh, 1.5, rh);
    }
    for (let r = 0; r < 4; r++) { const g = x.createLinearGradient(0, r * rh, 0, (r + 1) * rh); g.addColorStop(0, 'rgba(255,255,255,0.2)'); g.addColorStop(0.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.38)'); x.fillStyle = g; x.fillRect(0, r * rh, N, rh); }
    dots(500, 0.08);
  } else if (kind === 'metal') {   // brushed metal
    x.fillStyle = '#d4d6da'; x.fillRect(0, 0, N, N); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,255,255'},${0.02 + rnd() * 0.08})`; x.fillRect(0, rnd() * N, N, 1); }
  } else if (kind === 'fabric') {   // woven cloth
    x.fillStyle = '#ececec'; x.fillRect(0, 0, N, N);
    for (let i = 0; i < N; i += 2) { x.fillStyle = 'rgba(0,0,0,0.09)'; x.fillRect(i, 0, 1, N); x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(0, i, N, 1); }
    dots(500, 0.08);
  } else if (kind === 'concrete') {
    x.fillStyle = '#e8e8e8'; x.fillRect(0, 0, N, N); dots(2600, 0.1); dots(60, 0.18, 2);
  } else {   // plaster
    x.fillStyle = '#f3f3f3'; x.fillRect(0, 0, N, N); dots(1400, 0.06); dots(30, 0.08, 3);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.userData.shared = true;
  return (_tx[kind] = t);
}
// planar UVs by the dominant face direction, in world units (s = size of one tile): the texture keeps its scale on any box and survives fusing
function uvBox(geo, ox, oy, oz, s) {
  const p = geo.attributes.position, nr = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const X = p.getX(i) + ox, Y = p.getY(i) + oy, Z = p.getZ(i) + oz, ax = Math.abs(nr.getX(i)), ay = Math.abs(nr.getY(i)), az = Math.abs(nr.getZ(i));
    let u, v; if (ay >= ax && ay >= az) { u = X; v = Z; } else if (az >= ax) { u = X; v = Y; } else { u = Z; v = Y; }
    uv[i * 2] = u / s; uv[i * 2 + 1] = v / s;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo;
}
// Monitor pictures: five little patterns (code, chart, text, terminal, dashboard), shared by every screen; the colour comes from the emissive tint
const _scr = [];
function screenTex(i) {
  i %= 5; if (_scr[i]) return _scr[i];
  const c = document.createElement('canvas'); c.width = 64; c.height = 40; const x = c.getContext('2d');
  x.fillStyle = '#2a2a2a'; x.fillRect(0, 0, 64, 40); let seed = 977 + i * 131; const rnd = () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822519) >>> 0) / 4294967296);
  x.fillStyle = '#fff';
  if (i === 0) { for (let r = 0; r < 9; r++) { x.fillRect(4 + (r % 3) * 4, 4 + r * 4, 8 + rnd() * 36, 2); } }
  else if (i === 1) { for (let b = 0; b < 8; b++) { const h = 6 + rnd() * 26; x.fillRect(5 + b * 7, 36 - h, 5, h); } }
  else if (i === 2) { for (let r = 0; r < 8; r++) { x.fillRect(5, 5 + r * 4.4, 54 - (r % 3) * 8 - rnd() * 6, 2); } }
  else if (i === 3) { x.fillRect(4, 5, 4, 2); for (let r = 0; r < 6; r++) { x.fillRect(10, 5 + r * 5, 10 + rnd() * 34, 2); } x.fillRect(10, 35, 6, 2); }
  else { x.fillRect(4, 4, 26, 15); x.fillRect(34, 4, 26, 7); x.fillRect(34, 14, 26, 5); x.fillRect(4, 23, 56, 13); x.fillStyle = '#2a2a2a'; for (let k = 0; k < 6; k++) x.fillRect(8 + k * 9, 28 + (k % 3) * 2, 5, 6); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData.shared = true; return (_scr[i] = t);
}
const texMat = (kind, s, params) => { const m = new THREE.MeshStandardMaterial({ map: procTex(kind), ...params }); m.userData.s = s; return m; };
const texFit = (o) => { if (o.material.map && o.material.userData.s) uvBox(o.geometry, o.position.x, o.position.y, o.position.z, o.material.userData.s); return o; };

// The company sign: dark glass with a metallic sheen, an accent frame, the company logo (or a monogram) and the name; redrawn when the logo has loaded
const _logos = {};
function signSkin(title, stats, acc, amber, logoUrl) {
  const w = 1024, h = 300, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  let cb = null, img = null;
  const paint = () => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, amber ? '#3a2208' : '#0d1428'); g.addColorStop(0.55, amber ? '#1c1105' : '#141c38'); g.addColorStop(1, amber ? '#2e1b06' : '#0a1020');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const glow = x.createRadialGradient(w * 0.2, h * 0.5, 10, w * 0.2, h * 0.5, w * 0.6); glow.addColorStop(0, acc + '55'); glow.addColorStop(1, acc + '00'); x.fillStyle = glow; x.fillRect(0, 0, w, h);
    x.save(); x.globalAlpha = 0.07; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(w * 0.55, 0); x.lineTo(w * 0.72, 0); x.lineTo(w * 0.52, h); x.lineTo(w * 0.35, h); x.fill(); x.restore();   // diagonal sheen
    x.strokeStyle = acc; x.lineWidth = 5; x.globalAlpha = 0.9; x.beginPath(); x.roundRect(14, 14, w - 28, h - 28, 26); x.stroke(); x.globalAlpha = 0.25; x.lineWidth = 2; x.beginPath(); x.roundRect(28, 28, w - 56, h - 56, 18); x.stroke(); x.globalAlpha = 1;
    const R = 92, cx = 150, cy = h / 2;   // logo badge
    x.fillStyle = '#ffffff'; x.shadowColor = acc; x.shadowBlur = 26; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); x.shadowBlur = 0;
    if (img && img.naturalWidth) { x.save(); x.beginPath(); x.arc(cx, cy, R - 8, 0, 7); x.clip(); const k = Math.min((2 * R - 16) / img.naturalWidth, (2 * R - 16) / img.naturalHeight); x.drawImage(img, cx - img.naturalWidth * k / 2, cy - img.naturalHeight * k / 2, img.naturalWidth * k, img.naturalHeight * k); x.restore(); }
    else { x.fillStyle = acc; x.font = '800 110px Inter, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText((String(title).trim()[0] || '·').toUpperCase(), cx, cy + 6); }
    x.strokeStyle = acc; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, R + 8, 0, 7); x.stroke();
    const tx = 290, tw = w - tx - 50; x.textAlign = 'left'; x.textBaseline = 'middle';
    let fs = 118, name = String(title); x.font = `800 ${fs}px Inter, system-ui, sans-serif`; while (x.measureText(name).width > tw && fs > 44) { fs -= 4; x.font = `800 ${fs}px Inter, system-ui, sans-serif`; }
    if (x.measureText(name).width > tw) { while (x.measureText(name + '…').width > tw && name.length > 2) name = name.slice(0, -1); name += '…'; }
    const ng = x.createLinearGradient(tx, 0, tx, h); ng.addColorStop(0.25, '#ffffff'); ng.addColorStop(1, acc);
    x.shadowColor = acc; x.shadowBlur = 22; x.fillStyle = ng; x.fillText(name, tx, h * 0.42); x.shadowBlur = 0;
    x.fillStyle = acc; x.globalAlpha = 0.8; x.fillRect(tx, h * 0.42 + fs * 0.55, Math.min(tw, 260), 4); x.globalAlpha = 0.85;
    x.fillStyle = '#e2e8f0'; x.font = '500 36px Inter, system-ui, sans-serif'; let st = String(stats || ''); while (x.measureText(st).width > tw && st.length > 3) st = st.slice(0, -2); x.fillText(st, tx, h * 0.82); x.globalAlpha = 1;
    tex.needsUpdate = true;
  };
  paint();
  if (logoUrl) {
    const e = _logos[logoUrl] || (_logos[logoUrl] = (() => { const i = new Image(); const r = { i, done: false, cbs: [] }; i.onload = () => { r.done = true; r.cbs.splice(0).forEach((f) => f()); }; i.src = logoUrl; return r; })());
    const apply = () => { img = e.i; paint(); if (cb) cb(); };
    if (e.done) { img = e.i; paint(); } else e.cbs.push(apply);
  }
  return { tex, onLogo: (f) => { cb = f; } };
}

// Static solid meshes that share the same look are fused into one: hundreds of draw calls become a few dozen (less work for the processor and the graphics card)
function mergeStatic(group, skip) {
  group.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert(), buckets = new Map(), used = [];
  group.traverse((o) => {
    if (!o.isMesh || o.userData.keep || skip.has(o) || o.renderOrder || Array.isArray(o.material)) return;
    const m = o.material; if (m.emissiveMap || m.alphaMap || !(m.isMeshStandardMaterial || m.isMeshBasicMaterial) || m.isMeshPhysicalMaterial) return;
    const g = o.geometry; if (!g.attributes.position || !g.attributes.normal || (m.map && !g.attributes.uv)) return;
    const key = [m.type, m.map ? m.map.uuid : 0, m.color.getHex(), m.emissive ? m.emissive.getHex() : 0, m.emissiveIntensity, m.roughness, m.metalness, m.flatShading, m.side, m.transparent, m.opacity, m.depthWrite, o.castShadow, o.receiveShadow, m.customProgramCacheKey === THREE.Material.prototype.customProgramCacheKey ? '' : m.customProgramCacheKey()].join('|');
    let b = buckets.get(key); if (!b) buckets.set(key, b = { mat: m, meshes: [], cast: o.castShadow, recv: o.receiveShadow }); b.meshes.push(o);
  });
  for (const b of buckets.values()) {
    if (b.meshes.length < 2) continue;
    let n = 0; const parts = b.meshes.map((o) => { let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); n += g.attributes.position.count; return g; });
    const tx = !!b.mat.map, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uvs = tx ? new Float32Array(n * 2) : null; let at = 0;
    for (const g of parts) { pos.set(g.attributes.position.array, at * 3); nor.set(g.attributes.normal.array, at * 3); if (tx) uvs.set(g.attributes.uv.array, at * 2); at += g.attributes.position.count; g.dispose(); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); if (tx) geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    const fused = new THREE.Mesh(geo, b.mat); fused.castShadow = b.cast; fused.receiveShadow = b.recv; group.add(fused);
    for (const o of b.meshes) { o.parent.remove(o); o.geometry.dispose(); if (o.material !== b.mat) o.material.dispose(); }
  }
}

// A box with softly rounded edges (catches the light like a real object); segments only near the edges keep it cheap
function roundBox(w, h, d, r) {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  const g = new THREE.BoxGeometry(w, h, d, 2, 2, 2), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), c = new THREE.Vector3();
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    // the middle row of vertices sits at 0: pull the edge rows in so that the corner turns into an arc
    c.set(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z)));
    const dir = v.clone().sub(c); if (dir.lengthSq() > 1e-9) { dir.normalize(); v.copy(c).addScaledVector(dir, r); n.setXYZ(i, dir.x, dir.y, dir.z); }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
// A soft sky to reflect (glass, metal, shiny plastic): built once, from a small gradient scene
function skyEnvironment(renderer, dark) {
  const s = new THREE.Scene(), c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 128);
  if (dark) { gr.addColorStop(0, '#1b2447'); gr.addColorStop(0.5, '#3a4a78'); gr.addColorStop(1, '#2a3040'); }
  else { gr.addColorStop(0, '#6fb2f2'); gr.addColorStop(0.5, '#cfe6fb'); gr.addColorStop(0.55, '#ffeccc'); gr.addColorStop(1, '#8fae7a'); }
  x.fillStyle = gr; x.fillRect(0, 0, 4, 128);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide })));
  const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.04); pm.dispose(); tex.dispose();
  return rt.texture;
}
let _blob = null;
function blobTex() {   // a soft dark spot: the shadow where an object touches the floor
  if (_blob) return _blob;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
  g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  _blob = new THREE.CanvasTexture(c); _blob.colorSpace = THREE.SRGBColorSpace; return _blob;
}

export function createOffice3D(host, handlers) {
  const dimUI = (() => { const m = getComputedStyle(document.documentElement).getPropertyValue('--surface').trim(); const c = new THREE.Color(m || '#ffffff'); return (c.r + c.g + c.b) / 3 < 0.4; })();
  const dark = false;   // the world outside keeps its soft day colours in both interface themes: only the time of day changes the light
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });   // throws without WebGL: the caller falls back to 2D
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;   // the building does not move: the shadow map is redrawn only when the scene or the sun changes
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  host.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;outline:none;touch-action:none';
  const tip = document.createElement('div'); tip.className = 'o3-tip'; tip.hidden = true; host.appendChild(tip);
  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const inVision = () => document.body.classList.contains('vz-in');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 300);
  const hemi = new THREE.HemisphereLight(0xffffff, dark ? 0x334155 : 0x9aa7b8, dark ? 0.9 : 1.05);   // soft fill light: flatter, less contrast
  scene.add(hemi);
  try { scene.environment = skyEnvironment(renderer, dark); scene.environmentIntensity = dark ? 0.35 : 0.4; } catch (e) { /* no reflections: still fine */ }
  const sun = new THREE.DirectionalLight(0xffffff, dark ? 1.4 : 2.1);
  sun.position.set(-10, 18, 14); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);
  hemi.layers.enable(1); sun.layers.enable(1);   // the lights exist in both passes: otherwise three.js sees them change and checks every material again at every frame

  // wheel zooms only with ctrl/cmd (or a trackpad pinch): a plain scroll keeps scrolling the page. Once the owner has walked up to an office, the plain wheel zooms too
  renderer.domElement.addEventListener('wheel', (ev) => { if (!ev.ctrlKey && !ev.metaKey && (!focus || inVision())) ev.stopImmediatePropagation(); }, { capture: true, passive: true });
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = true;   // right button, or two fingers: slide along the building
  controls.minPolarAngle = 0.2; controls.maxPolarAngle = Math.PI / 2 - 0.02; controls.rotateSpeed = 0.7;
  controls.zoomToCursor = true;   // the wheel goes towards what is under the pointer

  // The building stands still; what changes while people work (screens, bubbles, raised hands, room signs) lives in a light layer of its own, so a change touches one person and not the whole building
  let live = null, seats = [], rooms = [], ticks = [], shapeSig = '', words = {}, campus = false, lastEv = null;
  const old3 = [];
  let group = null, hits = [], anim = [], sig = '', view = { cx: 0, cy: 3, cz: 0, dist: 20 };
  let hover = null, raf = 0, disposed = false, down = null;
  renderer.autoClear = false;
  function draw() { if (rain) { rain.tick(performance.now() / 1000); rain.px(2 * Math.tan(camera.fov * Math.PI / 360) / renderer.domElement.height * renderer.getPixelRatio()); } renderer.clear(); camera.layers.set(0); renderer.render(scene, camera); renderer.clearDepth(); camera.layers.set(1); renderer.render(scene, camera); camera.layers.set(0); while (old3.length) freeGroup(old3.pop()); }
  // ---------- a second, small look at the same building: one room or one person, drawn into a canvas of the page (Vision) ----------
  let port = null;   // { cv, g, key, id, r: room, s: person, sway, drag, tilt: where it is turned, p, c: where the eye is }
  function portFind() {
    const P = port; if (!P) return ''; const r = rooms.find((x) => x.key === P.key) || null, s = (r && P.id && seats.find((x) => x.room === r && x.emp.id === P.id)) || null; if (P.r && r && r !== P.r && r.key !== P.r.key) P.p = null;
    P.r = r; P.s = s; P.front = !!s && seats.some((x) => x.room === r && x.pos.z > s.pos.z + 0.8 && Math.abs(x.pos.x - s.pos.x) < 0.9); P.due = true; return s ? 'person' : r ? 'room' : '';
  }
  function portPose(asp) {
    const P = port, s = P.s, k = Math.tan(camera.fov * Math.PI / 360); let c, v;
    if (s) { c = s.pos.clone(); c.y += (P.front ? 0.86 : 0.8) * s.sc; v = new THREE.Vector3(-0.34, P.front ? 0.62 : 0.26, 1).setLength(Math.max(2.5, 0.72 / (k * asp))); }
    else { c = P.r.c.clone(); c.y += (FH - SLAB) / 2 - 0.28; v = new THREE.Vector3(-0.2, 0.22, 1).setLength(Math.min(17, RD / 2 + Math.max(1.2 / k, (Math.min(P.r.w, 5.4) / 2 - 0.42) / (k * asp)))); }
    return [c.clone().add(v.applyAxisAngle(UP, P.az).applyAxisAngle(new THREE.Vector3(1, 0, 0), -P.up)), c];
  }
  function portShot(ms) {
    const P = port, w = P.cv.clientWidth, h = P.cv.clientHeight; if (!P.r || !w || !h || !P.cv.offsetParent || P.hold) return;
    const move = P.p && (Math.abs(P.sway + P.drag - P.az) + Math.abs(P.tilt - P.up) > 0.002 || P.glide), dt = Math.min(0.1, (ms - P.ms) / 1000); if (!P.due && ms - P.ms < (move ? (document.body.classList.contains('vz-move') ? 30 : 15) : ticks.length || rain ? 33 : 80)) return; if (still && !P.due && !move) return;
    const e = still || !P.p ? 1 : 1 - Math.exp(-dt * 5.5); P.ms = ms; P.due = false; P.az += (P.sway + P.drag - P.az) * e; P.up += (P.tilt - P.up) * e;
    const [p, c] = portPose(w / h); if (!P.p) { P.c = c.clone(); P.p = still ? p.clone() : p.clone().sub(c).multiplyScalar(1.3).add(c); } P.p.lerp(p, e); P.c.lerp(c, e); P.glide = P.p.distanceTo(p) > 0.01;
    const el = renderer.domElement, pr = renderer.getPixelRatio(), W = Math.round(w * pr), Hh = Math.round(h * pr), main = !!host.offsetParent; if (!main && (el.width !== W || el.height !== Hh)) renderer.setSize(w, h, false); if (el.width < W || el.height < Hh) return;
    if (!main && !still) { const t = ms / 1000; for (const f of anim) f(t); for (const f of ticks) f(t); }
    const k = { p: camera.position.clone(), q: camera.quaternion.clone(), a: camera.aspect, n: camera.near }, hid = [], off = (o) => { if (o && o.visible) { o.visible = false; hid.push(o); } }, d = P.p.distanceTo(P.c);
    camera.position.copy(P.p); camera.lookAt(P.c); camera.aspect = w / h; camera.near = campus && !P.s ? Math.max(0.5, d - RD / 2 - 1.6) : 0.5; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); lod();
    for (const r of rooms) { off(r.far); off(r.close); } for (const s of seats) if (P.s || s.room !== P.r) off(s.tag); off(mark);   // the name is written under the picture
    renderer.setScissorTest(true); renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h); draw(); renderer.setScissorTest(false); renderer.setViewport(0, 0, el.width / pr, el.height / pr);
    if (P.cv.width !== W || P.cv.height !== Hh) { P.cv.width = W; P.cv.height = Hh; } P.g.clearRect(0, 0, W, Hh); P.g.drawImage(el, 0, el.height - Hh, W, Hh, 0, 0, W, Hh);
    for (const o of hid) o.visible = true; camera.position.copy(k.p); camera.quaternion.copy(k.q); camera.aspect = k.a; camera.near = k.n; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); if (main) { lod(); draw(); } else lodLate = true;
    if (!P.seen) { P.seen = true; P.cv.classList.add('on'); }
  }
  let lodLate = false;
  const look2 = {
    set(cv, key, id) { if (!port || port.cv !== cv) port = { cv, g: cv.getContext('2d'), sway: 0, drag: 0, tilt: 0, az: 0, up: 0, ms: 0, p: null }; const P = port; if (P.key !== key || P.id !== id) { P.key = key; P.id = id; P.drag = P.tilt = 0; } return portFind(); },
    sway(a) { if (port) port.sway = a; }, drag(x, y) { if (port) { port.drag = Math.max(-0.9, Math.min(0.9, port.drag + x)); port.tilt = Math.max(-0.12, Math.min(0.5, port.tilt + y)); } }, hold(v) { if (port) { port.hold = v; port.due = true; } }, off() { port = null; },
    at(x, y) {   // who is under this point of the small picture (0..1)
      const P = port; if (!P || !P.p || !P.r) return null; const c = new THREE.PerspectiveCamera(camera.fov, P.cv.clientWidth / P.cv.clientHeight, 0.5, 300); c.position.copy(P.p); c.lookAt(P.c); c.updateMatrixWorld(); ndc.set(x * 2 - 1, 1 - y * 2); ray.setFromCamera(ndc, c);
      const f = ray.intersectObjects(hits, false).find((h) => h.object.userData.seat && h.object.userData.room === P.r); return f ? { key: P.key, id: f.object.userData.seat.emp.id, name: f.object.userData.seat.emp.name } : null;
    },
  };
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();

  function freeGroup(g) {
    g.traverse((o) => { if (o.geometry) o.geometry.dispose(); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; if (o.isInstancedMesh) o.dispose(); for (const m of ms) { if (m.map && !m.map.userData.shared) m.map.dispose(); m.dispose(); } });
    scene.remove(g);
  }

  function resetView(animate = true) {
    const az = -0.5, pol = 1.2;   // a three-quarter view from the front-left, slightly above
    const p = new THREE.Vector3(view.cx + view.dist * Math.sin(pol) * Math.sin(az), view.cy + view.dist * Math.cos(pol) * 0.9, view.cz + view.dist * Math.sin(pol) * Math.cos(az)), c = new THREE.Vector3(view.cx, view.cy, view.cz);
    if (animate) return glideTo(p, c);
    camera.position.copy(p); controls.target.copy(c); controls.update();
  }

  // the sky: the page tells where the sun (or the moon) is and how bright the day is
  let sunC = null, skyM = null, skyP = { k: 1, x: 0.5, y: 0.7, night: false, warm: 0 };
  const COLD = new THREE.Color(0xa9b8ff), WARM = new THREE.Color(0xffa766), WHITE = new THREE.Color(0xfff4e6);
  function applySky() {
    const p = skyP; renderer.shadowMap.needsUpdate = true;
    const lvl = p.night ? 0.25 : 0.3 + 0.7 * p.k;   // how much light the sun gives
    sun.intensity = (dark ? 1.4 : 2.1) * lvl * (p.night ? 0.8 : 1) * (1 - (p.dim || 0));   // clouds and rain dim the sun
    sun.color.copy(p.night ? COLD : WHITE).lerp(WARM, p.night ? 0 : p.warm);
    hemi.intensity = (dark ? 0.9 : 1.05) * (p.night ? 0.55 : 0.7 + 0.3 * p.k) * (1 - (p.dim || 0) * 0.45);
    scene.environmentIntensity = 0.4 * (p.night ? 0.45 : 0.6 + 0.4 * p.k);
    hemi.color.copy(p.night ? COLD : WHITE).lerp(WARM, p.night ? 0 : p.warm * 0.6);
    renderer.toneMappingExposure = (p.night ? 1.05 : 1) * (dimUI ? 0.95 : 1);   // a touch softer next to a dark interface
    const eve = p.night ? 1 : Math.max(p.warm * 0.8, 1 - p.k, (p.dim || 0) * 1.6); lamps.value.setRGB(1 + eve * 0.9, 1 + eve * 0.62, 1 + eve * 0.3);
    if (skyM) skyM.color.set(p.night ? 0x223058 : 0xcfe8fb).lerp(WARM, p.night ? 0 : p.warm * 0.5).multiplyScalar(p.night ? 1 : 0.75 + 0.25 * p.k);
    rainSet(); if (rain) rain.light(p.night);
    if (sunC) { const a = (p.x - 0.5) * 2, e = 0.35 + p.y * 0.65;   // east to west across the sky, higher at midday
      sun.position.set(sunC.x + a * sunC.span * 1.1, sunC.H * 0.6 + (sunC.H * 1.2 + 6) * e, sunC.z + sunC.span * 1.0); }
  }

  // rain: the drops know the roofs, so none falls inside a room; the road gets wet and the puddles appear
  let shells = [], wet = [], pools = [], puddles = null, rain = null;
  const roofAt = (x, z) => { let h = 0; for (const s of shells) { const a = Math.abs(x - s.x) / s.hw, b = Math.abs(z - s.z) / s.hd; if (a < 1 && b < 1) h = Math.max(h, s.y + s.up * (1 - (s.cone ? Math.max(a, b) : a))); } return h; };
  function rainSet(again) {
    const k = ['rain', 'downpour', 'thunder'].includes(skyP.rain) ? skyP.rain : ''; if (!group || (!again && k === (rain ? rain.kind : ''))) return;
    if (rain) { rain.free(); rain = null; } for (const w of wet) { w.m.color.copy(w.c).multiplyScalar(k ? w.dim : 1); w.m.roughness = k ? w.rough : w.r0; } if (puddles) puddles.visible = !!k;
    if (!k || still || !sunC) return;
    rain = createRain(k, { x: sunC.x, z: sunC.z + 2, r: sunC.span * 0.75 + 13, top: sunC.H + 5 }, roofAt, pools); rain.light(skyP.night); scene.add(rain.group);
  }

  function build(d, first) {
    for (const g of [group, live]) if (g) { scene.remove(g); old3.push(g); }   // thrown away only after the new one has been drawn: the graphics card keeps the materials it has already prepared
    live = new THREE.Group(); seats = []; rooms = []; ticks = []; words = d.labels;
    group = new THREE.Group(); hits = []; anim = []; setHover(null); const blobs = [], K = new Stage();
    crowd((d.offices || []).concat(d.penthouse || [], ...(d.annexes || []).map((a) => a.offices)).reduce((n, o) => n + Math.min(9, (o.team || []).length), 0));
    const accent = new THREE.Color(d.roof || d.accent || '#6366f1');
    const shape = ['loft', 'house', 'campus'].includes(d.shape) ? d.shape : 'tower';
    const offices = d.offices || [], annexes = d.annexes || [];
    const concrete = dark ? 0x2b3140 : 0xe8ecf2, frame = dark ? 0x64748b : 0xc4ccd8;
    const mats = {
      slab: texMat('concrete', 2, { color: shape === 'loft' ? (dark ? 0x6b3426 : 0xb35a3f) : concrete, roughness: 0.85 }),
      frame: new THREE.MeshStandardMaterial({ color: frame, roughness: 0.75, metalness: 0.05 }),
      amber: new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.7, metalness: 0.05 }),
      glass: new THREE.MeshPhysicalMaterial({ color: dark ? 0x7aa7d8 : 0xb9dcff, transparent: true, opacity: dark ? 0.16 : 0.07, roughness: 0.3, metalness: 0, clearcoat: 0.3, depthWrite: false, side: THREE.DoubleSide }),
      glassSide: new THREE.MeshBasicMaterial({ color: dark ? 0x5b86b8 : 0x9cc5ee, transparent: true, opacity: dark ? 0.16 : 0.18, depthWrite: false, side: THREE.DoubleSide }),
      back: texMat('plaster', 2, { color: dark ? 0x141a28 : 0xdde3ee, roughness: 0.9 }),
      wood: texMat('wood', 0.9, { color: 0x9a7b5a, roughness: 0.7 }),
      roof: texMat('tiles', 1.8, { color: accent, roughness: 0.75, metalness: 0 }),
      signMetal: texMat('metal', 1, { color: 0x8d97a8, roughness: 0.38, metalness: 0.75 }),
    };
    shells = []; const bounds = { minX: 1e9, maxX: -1e9, minZ: 1e9, maxZ: -1e9, maxY: 0 };

    // one structure (the main building, a campus house, or the building of another app), placed at spec.ox / spec.oz
    function building(spec) {
      const COLS = spec.cols, n = spec.offices.length, rows = n ? Math.ceil(n / COLS) : 0, W = COLS * RW, off = spec.lobby ? 0 : 1;
      K.origin(spec.ox, spec.oz);
      const baseY = (f) => (f - off) * FH, FM = spec.amber ? mats.amber : mats.frame;
      const G = new THREE.Group(); G.position.set(spec.ox, 0, spec.oz); group.add(G);
      const blob = (x, y, z, w, dd, a) => blobs.push([spec.ox + x, y + 0.012, spec.oz + z, w, dd, a]);
      const box = (w, h, dd, m, x, y, z, shadow = true) => { const o = new THREE.Mesh(Math.min(w, h, dd) >= 0.05 && Math.max(w, h, dd) < 3 ? roundBox(w, h, dd, Math.min(0.035, Math.min(w, h, dd) * 0.3)) : new THREE.BoxGeometry(w, h, dd), m); o.position.set(x, y, z); texFit(o); o.castShadow = shadow; o.receiveShadow = true; G.add(o); return o; };

      function floorShell(floor) {
        const y = baseY(floor), mid = y + SLAB + (FH - SLAB) / 2;
        box(W + 0.3, SLAB, RD + 0.3, mats.slab, 0, y + SLAB / 2, 0);
        box(W, FH - SLAB, 0.06, mats.back, 0, mid, -RD / 2);
        for (const sx of [-1, 1]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(RD, FH - SLAB), mats.glassSide); g.rotation.y = Math.PI / 2; g.position.set(sx * W / 2, mid, 0); G.add(g); }
        const fg = new THREE.Mesh(new THREE.PlaneGeometry(W, FH - SLAB), mats.glass); fg.position.set(0, mid, RD / 2); fg.renderOrder = 5; G.add(fg);
        for (let i = 0; i <= COLS; i++) box(0.09, FH - SLAB, 0.09, FM, -W / 2 + i * RW, mid, RD / 2);
        box(W + 0.12, 0.1, 0.12, FM, 0, y + FH, RD / 2);
        return y + SLAB;
      }
      function person(emp, x, y, z, colr, lit) {   // the part that never changes; arms and eyes belong to everybody together (see crowd), the rest is in setSeat()
        const h = hash(emp.name || 'x'), look = lookOf(emp.name || 'x', emp.face), body = look.top ? new THREE.Color(look.top) : mix(mix(colr, '#ffffff', 0.12), SHIRTS[(h >>> 9) % SHIRTS.length], 0.3), dim = lit ? 1 : 0.55, sc = look.size;
        figure(K, x, y, z, look, body); blob(x, y, z, 0.9, 0.9, 0.9);
        const nc = new THREE.Color(colr).lerp(new THREE.Color(0xffffff), 0.12);
        if (lit) floorRing(K, x, y + 0.058, z, nc);   // a ring on the floor under whoever is in an open room
        return { h, n: seats.length, body, skin: look.skin, dim, lit, nc, sc, pos: new THREE.Vector3(spec.ox + x, y, spec.oz + z) };
      }
      // what makes a room a place: windows, pictures and lamps, then seats, tables or a kitchen where the desks leave space; always the same for the same office
      function decor(name, n, cx, y, half, colr) {
        const h = hash('room:' + name), wall = -RD / 2 + 0.085, rowsN = Math.ceil(Math.min(n, 9) / 3), wide = half > 3, soft = mix(colr, INK.ivory, 0.35), deep = mix(colr, INK.night, 0.22), shut = [INK.petrol, INK.olive, INK.brick, INK.lagoon][h % 4], side = h % 2 ? 1 : -1, F = y + 0.052;
        const slots = Math.max(3, Math.floor(half * 2 / 1.4)), step = half * 2 / slots, book = rowsN < 2 ? (side > 0 ? 0 : slots - 1) : -1;
        for (let i = 0; i < slots; i++) {   // along the back wall: a window every other place, something of their own in between
          const x = cx - half + step * (i + 0.5), k = (h >>> (i % 8 + 2)) + i;
          if (i === book) { shelf(K, x, y, -RD / 2 + 0.26, h); blob(x, y, -RD / 2 + 0.3, 1.5, 0.8, 0.6); } else if (i % 2 === 0) windowAt(K, x, y + 1.68, wall, shut); else if (k % 3 === 0) pinboardAt(K, x, y + 1.72, wall, h + i); else if (k % 3 === 1) for (const s of [0, 1]) pictureAt(K, x + s * 0.5 - 0.25, y + 1.74 - s * 0.1, wall, k + s, 0.84); else pictureAt(K, x, y + 1.72, wall, k >>> 1, 1.15);
        }
        skirting(K, cx, y + 0.05, wall, half * 2);
        for (let i = 0, m = Math.max(2, Math.round(half * 0.9)); i < m; i++) hanging(K, cx - half + half * 2 * (i + 0.5) / m, y + FH - SLAB, 0.3, deep);
        const green = (x, z, v, k) => { plant(K, x, y, z, v, k); blob(x, y, z, 0.8 * k, 0.8 * k, 0.8); };
        const lounge = (x, z, s) => { rug(K, x, F, z, 2.5, 1.5, soft); sofa(K, x + s * 1.1, y, z, -s * Math.PI / 2, true, INK.petrol); lowTables(K, x + s * 0.15, y, z); sofa(K, x - s, y, z, s * Math.PI / 2, false, INK.saffron); blob(x + s * 1.1, y, z, 1.2, 1.9, 0.7); blob(x - s, y, z, 1.2, 1.2, 0.7); };
        const meet = (x, z) => { rug(K, x, F, z, 2.1, 1.7, soft); meetingTable(K, x, y, z, deep); blob(x, y, z, 1.7, 1.7, 0.6); };
        green(cx + side * (half - 0.3), -RD / 2 + 0.42, h >>> 4, 1.05); if (rowsN > 1) green(cx - side * (half - 0.25), -RD / 2 + 0.38, h >>> 7, 0.8);
        if (wide) { const q = half / 2 + 1.1; lounge(cx + q, 0.6, 1); globes(K, cx + half - 0.35, y, 1.7); meet(cx - q, 0.7); kitchen(K, cx - q, y, -RD / 2 + 0.38); trolley(K, cx - half + 0.3, y, -RD / 2 + 0.35); green(cx - half + 0.35, 1.9, h >>> 9, 0.9); }
        else if (rowsN < 2 && (h >>> 3) % 3) { lounge(cx, 1.35, side); globes(K, cx + side * (half - 0.22), y, 0.35); }
        else if (rowsN < 2) { meet(cx + side * 0.75, 1.3); pouf(K, cx - side * (half - 0.55), y, 1.5, INK.brick); green(cx - side * (half - 0.3), 0.55, h >>> 9, 0.75); }
        else if (rowsN < 3) { rug(K, cx, F, 1.72, 2.6, 1.05, soft); pouf(K, cx + side * 1.35, y, 1.75, INK.saffron); pouf(K, cx + side * 0.5, y, 1.85, INK.brick); trolley(K, cx - side * (half - 0.3), y, 1.2); green(cx - side * (half - 0.3), 1.95, h >>> 9, 0.7); }
      }
      function screenBox(sm, x, y, z, w, hh, turn) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, 0.032), sm); m.position.set(x, y, z); m.rotation.y = turn; m.userData.keep = true; G.add(m); }
      function desks(team, cx, y, colr, lit, room) {   // rows of three: one, two or (from the seventh person) three rows
        const nn = Math.min(team.length, 9), rowsN = Math.ceil(nn / 3), zs = rowsN < 2 ? [-0.5] : rowsN < 3 ? [-1.3, 0.35] : [-1.4, 0.2, 1.8];
        team.slice(0, 9).forEach((emp, i) => {
          const row = Math.floor(i / 3), inRow = Math.min(3, nn - row * 3), idx = i % 3;
          const eh = hash(emp.name || 'x'), jx = ((eh >> 5) % 9 - 4) * 0.02, jz = ((eh >> 9) % 7 - 3) * 0.03;   // every desk sits a little off, so the rows don't look like an assembly line
          const x = cx + (idx - (inRow - 1) / 2) * 1.25 + jx, z = zs[row] + jz;
          blob(x, y, z, 1.5, 1.0, 0.8);
          const dh = hash('desk:' + (emp.name || 'x')); desk(K, x, y, z, dh, mix(colr, INK.ivory, 0.2));
          const tint = SCREEN_TINTS[(eh >>> 3) % SCREEN_TINTS.length];
          const sm = new THREE.MeshStandardMaterial({ color: 0x141a24, emissive: 0x334155, emissiveMap: screenTex((eh >>> 11) % 5), emissiveIntensity: lit ? 0.12 : 0.02, roughness: 0.3 });
          for (const q of screens(K, x, y, z, dh)) screenBox(sm, ...q);
          chair(K, x, y, z - 0.49, ((eh % 7) - 3) * 0.05, [INK.petrol, INK.slate, INK.olive, INK.night][(eh >>> 13) % 4]); blob(x, y, z - 0.6, 0.8, 0.8, 0.5);
          const p = person(emp, x, y, z - 0.45, colr, lit), hit = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.45, 0.95), HITM); hit.visible = false;   // never drawn, only found by the pointer
          hit.position.set(x, y + 0.75, z - 0.25); G.add(hit); hits.push(hit);
          const seat = { ...p, sm, tint, hit, room, i, sig: null, dyn: null, tag: null, tick: null }; hit.userData = { type: 'person', seat, room }; seats.push(seat); setSeat(seat, emp);
        });
      }
      function addRoom(type, o, cx, y, w, lit, hit) {   // what can change in a room: its signs and the amber light
        const r = { type, key: type === 'management' ? '@' : o.id, w, lit, hit, c: new THREE.Vector3(spec.ox + cx, y, spec.oz), sig: null, near: false, asks: 0, n: rooms.length, bx: campus ? 0 : spec.ox, detail: [] };
        hit.userData.room = r; rooms.push(r); K.room = r; K.dim = lit ? 1 : 0.62; return r;
      }
      function roomHit(id, cx, cy, cz, w, h, dd, info) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
        m.position.set(cx, cy, cz); m.userData = { hc: accent, ...info, id };
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0xffffff })); edges.visible = false; m.add(edges); m.userData.edges = edges;
        G.add(m); hits.push(m); return m;
      }

      if (spec.lobby) {   // ground floor: lobby with the door to create a new office
        const gy = floorShell(0);
        box(2.2, 2.3, 0.06, new THREE.MeshPhysicalMaterial({ color: accent, transparent: true, opacity: 0.55, roughness: 0.1, depthWrite: false }), 0, gy + 1.15, RD / 2 - 0.3);
        box(2.4, 0.1, 0.12, FM, 0, gy + 2.35, RD / 2 - 0.3);
        const dl = sprite(labelTexture([d.labels.newOffice], { bg: 'rgba(15,23,42,.8)', w: 512, h: 128 }), 2.6, 0.25); dl.position.set(0, gy + 2.85, RD / 2 + 0.2); G.add(dl);
        for (const sx of [-1, 1]) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.4, 14), new THREE.MeshStandardMaterial({ color: 0x8b5e3c })); pot.position.set(sx * Math.min(2.1, W / 2 - 0.4), gy + 0.2, RD / 2 - 0.5); const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), new THREE.MeshStandardMaterial({ color: 0x2f9e5a, roughness: 0.8 })); leaf.position.set(pot.position.x, gy + 0.75, RD / 2 - 0.5); leaf.castShadow = true; G.add(pot, leaf); }
        roomHit('', 0, gy + 1.15, RD / 2 - 0.3, 2.4, 2.3, 0.8, { type: 'new', name: d.labels.newOffice, line: '' });
      }

      spec.offices.forEach((o, i) => {   // office floors: row 0 at the top, just under the penthouse
        const row = Math.floor(i / COLS), col = i % COLS, floor = rows - row;
        if (col === 0) floorShell(floor);
        const y = baseY(floor) + SLAB, cx = -W / 2 + RW * (col + 0.5), colr = new THREE.Color(o.color || '#6366f1'), lit = !!o.open && !spec.dim;
        const plate = new THREE.Mesh(new THREE.BoxGeometry(RW - 0.14, 0.05, RD - 0.12), fill(texMat('floor', 2.4, { color: mix(mix('#dcb27f', colr, 0.1), '#8a8f98', lit ? 0 : 0.45), roughness: 0.6 }), lit ? 0.3 : 0.1));
        plate.position.set(cx, y + 0.025, 0); texFit(plate); plate.receiveShadow = true; G.add(plate);
        const wall = new THREE.Mesh(new THREE.BoxGeometry(RW - 0.14, FH - SLAB - 0.15, 0.05), fill(texMat('plaster', 2, { color: mix(mix(colr, '#f4ead9', 0.55), '#8a8f98', lit ? 0 : 0.5), roughness: 0.85 }), lit ? 0.35 : 0.1));
        wall.position.set(cx, y + (FH - SLAB) / 2, -RD / 2 + 0.06); texFit(wall); G.add(wall);
        if (o.dept) { const strip = new THREE.Mesh(new THREE.BoxGeometry(RW - 0.14, 0.07, 0.3), new THREE.MeshBasicMaterial({ color: o.deptColor || '#6366f1' })); strip.position.set(cx, y + 0.07, RD / 2 - 0.2); G.add(strip); }
        if (col > 0) box(0.05, FH - SLAB, RD, FM, cx - RW / 2, y + (FH - SLAB) / 2, 0, false).material = new THREE.MeshPhysicalMaterial({ color: 0xcfe2ee, transparent: true, opacity: 0.16, depthWrite: false });
        if (lit) { const glow = new THREE.Mesh(new THREE.PlaneGeometry(RW - 0.3, 0.14), new THREE.MeshBasicMaterial({ color: colr, transparent: true, opacity: 0.8 })); glow.position.set(cx, y + FH - SLAB - 0.1, RD / 2 - 0.05); G.add(glow); }
        const r = addRoom('office', o, cx, y, RW - 0.14, lit, roomHit(o.id, cx, y + (FH - SLAB) / 2, 0, RW - 0.1, FH - SLAB, RD - 0.1, { type: 'office', hc: colr, name: o.name, line: '' }));
        desks(o.team || [], cx, y, colr, lit, r); decor(o.name || o.id, (o.team || []).length, cx, y, RW / 2 - 0.1, colr); setRoom(r, o);
      });
      if (spec.free) for (let i = n; i < rows * COLS; i++) {   // empty places of the last floor
        const col = i % COLS, y = baseY(rows - Math.floor(i / COLS)) + SLAB, cx = -W / 2 + RW * (col + 0.5);
        const f = new THREE.Mesh(new THREE.PlaneGeometry(RW - 0.4, RD - 0.4), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.1, side: THREE.DoubleSide })); f.rotation.x = -Math.PI / 2; f.position.set(cx, y + 0.03, 0); G.add(f);
        const fl = sprite(labelTexture([d.labels.free], { bg: 'rgba(100,116,139,.55)', w: 512, h: 110 }), 2.2, 110 / 512); fl.position.set(cx, y + 1.4, RD / 2 - 0.5); G.add(fl);
        roomHit('', cx, y + (FH - SLAB) / 2, 0, RW - 0.1, FH - SLAB, RD - 0.1, { type: 'new', name: d.labels.newOffice, line: d.labels.free });
      }
      if (spec.pent) {   // management
        const py = floorShell(rows + 1), pt = spec.pent;
        const pplate = new THREE.Mesh(new THREE.BoxGeometry(W - 0.2, 0.05, RD - 0.12), fill(texMat('floor', 2.4, { color: mix(mix('#dcb27f', accent, 0.1), '#8a8f98', pt.open ? 0 : 0.45), roughness: 0.6 }), pt.open ? 0.3 : 0.1)); pplate.position.set(0, py + 0.025, 0); texFit(pplate); pplate.receiveShadow = true; G.add(pplate);
        const pwall = new THREE.Mesh(new THREE.BoxGeometry(W - 0.2, FH - SLAB - 0.15, 0.05), fill(texMat('plaster', 2, { color: mix(mix(accent, '#f4ead9', 0.55), '#8a8f98', pt.open ? 0 : 0.5), roughness: 0.85 }), pt.open ? 0.35 : 0.1)); pwall.position.set(0, py + (FH - SLAB) / 2, -RD / 2 + 0.06); texFit(pwall); G.add(pwall);
        if (pt.open) { const pglow = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.4, 0.14), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.8 })); pglow.position.set(0, py + FH - SLAB - 0.1, RD / 2 - 0.05); G.add(pglow); }
        const r = addRoom('management', pt, 0, py, W - 0.2, !!pt.open, roomHit('', 0, py + (FH - SLAB) / 2, 0, W - 0.2, FH - SLAB, RD - 0.1, { type: 'management', name: d.labels.management, line: '' }));
        desks(pt.team || [], 0, py, accent, !!pt.open, r); decor('@', (pt.team || []).length, 0, py, W / 2 - 0.2, accent); setRoom(r, pt);
      }

      // roof
      const top = baseY(rows + (spec.pent ? 2 : 1)), roofW = W + 0.6, roofD = RD + 0.6;
      let roofTop = top; shells.push({ x: spec.ox, z: spec.oz, hw: roofW / 2, hd: roofD / 2, y: top + (spec.roof === 'saw' ? 0.9 : spec.roof === 'flat' ? 0.34 : 0), up: spec.roof === 'gable' ? Math.min(4.4, 1.5 + W * 0.24) : spec.roof === 'pyramid' ? 2.1 : 0, cone: spec.roof === 'pyramid' });
      if (spec.roof === 'gable') {
        const h = Math.min(4.4, 1.5 + W * 0.24), sh = new THREE.Shape(); sh.moveTo(-roofW / 2 - 0.2, 0); sh.lineTo(roofW / 2 + 0.2, 0); sh.lineTo(0, h); sh.closePath();
        const geo = new THREE.ExtrudeGeometry(sh, { depth: roofD + 0.6, bevelEnabled: false }); geo.translate(0, 0, -(roofD + 0.6) / 2);
        const m = new THREE.Mesh(geo, mats.roof); m.position.y = top; texFit(m); m.castShadow = true; m.receiveShadow = true; G.add(m);
        box(0.55, h * 0.9, 0.55, mats.slab, W / 2 - 0.9, top + h * 0.55, -RD / 4); roofTop = top + h;
      } else if (spec.roof === 'pyramid') {
        const h = 2.1, geo = new THREE.ConeGeometry(1, 1, 4); geo.rotateY(Math.PI / 4); geo.scale((RW + 0.8) / 2 / 0.7071, h, (RD + 0.8) / 2 / 0.7071);
        const m = new THREE.Mesh(geo, mats.roof); m.position.y = top + h / 2; texFit(m); m.castShadow = true; G.add(m); roofTop = top + h;
      } else {
        box(roofW, 0.34, roofD, mats.roof, 0, top + 0.17, 0); roofTop = top + 0.34;
        if (spec.roof === 'saw') {
          const cnt = Math.max(2, Math.round(W / 2.4)), tw = roofW / cnt, th = 1.15, sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(tw, 0); sh.lineTo(tw, th); sh.closePath();
          for (let k = 0; k < cnt; k++) { const geo = new THREE.ExtrudeGeometry(sh, { depth: roofD, bevelEnabled: false }); geo.translate(0, 0, -roofD / 2); const m = new THREE.Mesh(geo, mats.roof); m.position.set(-roofW / 2 + k * tw, top + 0.34, 0); texFit(m); m.castShadow = true; G.add(m); }
          roofTop = top + 0.34 + th;
        }
        if (spec.antenna) {
          const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.8, 8), FM); mast.position.set(W / 2 - 0.6, roofTop + 0.9, -RD / 2 + 0.8); G.add(mast);
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), new THREE.MeshBasicMaterial({ color: 0xef4444 })); bulb.position.set(W / 2 - 0.6, roofTop + 1.85, -RD / 2 + 0.8); bulb.userData.keep = true; G.add(bulb);
          anim.push((t) => { bulb.material.color.setRGB(0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.6)), 0.1, 0.1); });
          roofTop += 2;
        }
      }
      if (spec.sign) {
        const onRoof = spec.roof === 'flat' || spec.roof === 'saw', sw = onRoof ? W * 0.86 : 3.6, sh = Math.max(1.1, sw * 0.29), lift = onRoof ? 0.5 : 1.1;
        const acc = '#' + (spec.amber ? new THREE.Color(0xf59e0b) : accent).getHexString();
        const draw = signSkin(spec.sign.title, spec.sign.stats, acc, !!spec.amber, d.logo);
        const sm = new THREE.MeshStandardMaterial({ map: draw.tex, emissive: 0xffffff, emissiveMap: draw.tex, emissiveIntensity: 0.85, roughness: 0.35, metalness: 0.1 });
        const sign = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, 0.16), [mats.signMetal, mats.signMetal, mats.signMetal, mats.signMetal, sm, mats.signMetal]);
        const baseY = onRoof ? top + 0.34 : 0, sy = baseY + lift + sh / 2, sx = onRoof ? 0 : -W / 2 - sw / 2 - 0.6, sz = onRoof ? RD / 2 - 0.2 : RD / 2 + 0.8;
        sign.position.set(sx, sy, sz); sign.castShadow = true; G.add(sign);
        for (const lx of [-1, 1]) box(0.1, lift + 0.05, 0.1, mats.signMetal, sx + lx * (sw / 2 - 0.3), baseY + (lift + 0.05) / 2, sz, false);
        const neon = new THREE.MeshBasicMaterial({ color: new THREE.Color(acc) });   // glowing edge strips, pulsing slowly
        for (const ey of [-1, 1]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(sw - 0.1, 0.045, 0.03), neon); bar.position.set(sx, sy + ey * (sh / 2 - 0.045), sz + 0.09); bar.userData.keep = true; G.add(bar); }
        anim.push((t) => { neon.color.set(acc).multiplyScalar(0.8 + 0.2 * Math.sin(t * 1.6)); });
        draw.onLogo(() => { dirty = true; });
        if (onRoof) roofTop = Math.max(roofTop, sy + sh / 2);
      }
      bounds.minX = Math.min(bounds.minX, spec.ox - W / 2 - 0.6); bounds.maxX = Math.max(bounds.maxX, spec.ox + W / 2 + 0.6);
      bounds.minZ = Math.min(bounds.minZ, spec.oz - RD / 2 - 0.6); bounds.maxZ = Math.max(bounds.maxZ, spec.oz + RD / 2 + 0.6); bounds.maxY = Math.max(bounds.maxY, roofTop);
      return G;
    }

    const pent = d.penthouse || { team: [], open: false }, sign = { title: d.name || 'Your company', stats: d.labels.stats };
    campus = shape === 'campus';
    if (shape === 'campus') {
      const n = offices.length, gc = n <= 3 ? Math.max(1, n) : n <= 6 ? 3 : 4, dx = RW + 3.6, dz = RD + 3.4, rowsC = Math.max(1, Math.ceil((n + 1) / gc));
      building({ ox: 0, oz: -dz, cols: 1, offices: [], pent, lobby: false, roof: 'pyramid', sign, dim: false });   // management, at the back
      offices.forEach((o, i) => { const c = i % gc, r = Math.floor(i / gc); building({ ox: (c - (gc - 1) / 2) * dx, oz: r * dz, cols: 1, offices: [o], pent: null, lobby: false, roof: 'pyramid' }); });
      { const i = n, c = i % gc, r = Math.floor(i / gc), x = (c - (gc - 1) / 2) * dx, z = r * dz;   // a free plot: click to create a new office
        const pad = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD * 0.8), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.16, side: THREE.DoubleSide })); pad.rotation.x = -Math.PI / 2; pad.position.set(x, 0.05, z); group.add(pad);
        const pl = sprite(labelTexture([d.labels.newOffice], { bg: 'rgba(15,23,42,.8)', w: 512, h: 128 }), 2.6, 0.25); pl.position.set(x, 1.6, z + 1); group.add(pl);
        const hm = new THREE.Mesh(new THREE.BoxGeometry(RW, 2.2, RD * 0.8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); hm.position.set(x, 1.1, z); hm.userData = { hc: accent, type: 'new', id: '', name: d.labels.newOffice, line: '' };
        const ed = new THREE.LineSegments(new THREE.EdgesGeometry(hm.geometry), new THREE.LineBasicMaterial({ color: 0xffffff })); ed.visible = false; hm.add(ed); hm.userData.edges = ed; group.add(hm); hits.push(hm);
        bounds.minX = Math.min(bounds.minX, x - RW / 2); bounds.maxX = Math.max(bounds.maxX, x + RW / 2); bounds.maxZ = Math.max(bounds.maxZ, z + RD / 2 + 0.6);
        void rowsC; }
    } else {
      const COLS = shape === 'loft' ? Math.min(5, Math.max(1, offices.length)) : shape === 'house' ? Math.min(2, Math.max(1, offices.length)) : Math.min(3, Math.max(1, offices.length));
      building({ ox: 0, oz: 0, cols: COLS, offices, pent, lobby: true, roof: shape === 'loft' ? 'saw' : shape === 'house' ? 'gable' : 'flat', sign, free: true, antenna: shape !== 'house', dim: false });
    }
    // buildings of other apps, linked to this one by a walkway
    annexes.forEach((a) => {
      const ox = bounds.maxX + 4.2 + RW / 2, gap0 = bounds.maxX;
      const wk = new THREE.Mesh(new THREE.BoxGeometry(ox - RW / 2 - gap0 + 1, 0.12, 1.4), mats.amber); wk.position.set((gap0 + ox - RW / 2) / 2 - 0.5, 0.06, 0); wk.receiveShadow = true; group.add(wk);
      building({ ox, oz: 0, cols: 1, offices: a.offices, pent: null, lobby: false, roof: 'flat', sign: { title: a.name, stats: a.stats }, amber: true, dim: !!a.offline });
    });

    // ground: soft light halo and shadow catcher (a lawn for the house and the campus)
    const bw = bounds.maxX - bounds.minX, bd = bounds.maxZ - bounds.minZ, mxc = (bounds.minX + bounds.maxX) / 2, mzc = (bounds.minZ + bounds.maxZ) / 2, span = Math.max(bw, bd);
    const gc = document.createElement('canvas'); gc.width = gc.height = 256; { const x = gc.getContext('2d'), gr = x.createRadialGradient(128, 128, 10, 128, 128, 128), c = accent.clone(); gr.addColorStop(0, `rgba(${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0},.22)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); }
    const gt = new THREE.CanvasTexture(gc); gt.colorSpace = THREE.SRGBColorSpace;
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(span * 1.9 + 14, span * 1.9 + 14), new THREE.MeshBasicMaterial({ map: gt, transparent: true, depthWrite: false }));
    halo.rotation.x = -Math.PI / 2; halo.position.set(mxc, -0.03, mzc); group.add(halo);
    {   // landscape: lawn that fades out, road, pond, trees, bushes and far hills (fixed seed: it does not change at every redraw)
      let sd = 20241221; const rnd = () => (sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0) / 4294967296;
      const R0 = span * 0.75 + 7, gcol = dark ? 0x2b5a3a : 0x74c083;
      const fc = document.createElement('canvas'); fc.width = fc.height = 128; { const x = fc.getContext('2d'), gr = x.createRadialGradient(64, 64, 20, 64, 64, 64); gr.addColorStop(0, '#fff'); gr.addColorStop(0.62, '#fff'); gr.addColorStop(1, '#000'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); }
      const fade = new THREE.CanvasTexture(fc);
      const lawn = new THREE.Mesh(new THREE.CircleGeometry(R0 * 2.6, 64), new THREE.MeshStandardMaterial({ color: gcol, roughness: 1, transparent: true, alphaMap: fade, depthWrite: false }));
      lawn.rotation.x = -Math.PI / 2; lawn.position.set(mxc, -0.02, mzc); lawn.receiveShadow = true; group.add(lawn);
      const road = new THREE.Mesh(new THREE.PlaneGeometry(3.2, R0 * 2.4), new THREE.MeshStandardMaterial({ color: dark ? 0x3b4252 : 0xcfd5dd, roughness: 0.95 }));
      road.rotation.x = -Math.PI / 2; road.position.set(mxc, -0.005, mzc + bd / 2 + R0 * 1.2 - 0.6); road.receiveShadow = true; group.add(road);
      const plaza = new THREE.Mesh(new THREE.BoxGeometry(bw + 2.4, 0.05, 2.2), new THREE.MeshStandardMaterial({ color: dark ? 0x475066 : 0xe3e7ee, roughness: 0.9 })); plaza.position.set(mxc, 0.01, bounds.maxZ + 0.5); plaza.receiveShadow = true; group.add(plaza);
      wet = [[lawn, 0.78, 1], [road, 0.5, 0.22], [plaza, 0.58, 0.2]].map(([m, dim, rough]) => { m.userData.keep = true; return { m: m.material, c: m.material.color.clone(), r0: m.material.roughness, dim, rough }; });
      const zf = bounds.maxZ, pl = [[-0.7, zf + 4.2, 1.05], [0.9, zf + 7.4, 0.8], [-0.4, zf + 11, 1.25], [0.6, zf + 16, 0.9], [-bw / 2 - 1.6, zf + 1.6, 1.1], [bw / 2 + 2.1, zf + 2.8, 1.3], [-3.8, zf + 5.4, 0.8], [4.2, zf + 7, 1]].map(([x, z, k]) => [mxc + x, z, k, 0.006]).concat([[mxc - bw * 0.27, zf + 0.75, 0.6, 0.042], [mxc + bw * 0.3, zf + 0.4, 0.75, 0.042]]);
      pools = pl; puddles = createPuddles(pl); group.add(puddles);
      const pond = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), new THREE.MeshStandardMaterial({ color: dark ? 0x1e4f7a : 0x5aaee0, roughness: 0.15, metalness: 0.1 })); pond.rotation.x = -Math.PI / 2; pond.scale.set(1.5, 1, 1); pond.position.set(mxc - bw / 2 - 6.5, -0.005, mzc + bd * 0.3 + 3); pond.receiveShadow = true; group.add(pond);
      const keep = (x, z, m = 2.4) => (Math.abs(x - mxc) < bw / 2 + m && Math.abs(z - mzc) < bd / 2 + m) || (Math.abs(x - mxc) < 2.6 && z > mzc) || (Math.hypot((x - pond.position.x) / 1.5, z - pond.position.z) < 3.6);
      const leaf = [0x3f9d5a, 0x2f8a4e, 0x57b36d, 0x6dbb5a].map((c) => new THREE.MeshStandardMaterial({ color: dark ? new THREE.Color(c).multiplyScalar(0.55) : c, roughness: 0.9, flatShading: true }));
      const trunkM = new THREE.MeshStandardMaterial({ color: dark ? 0x4a3a2c : 0x8a6a4a, roughness: 1 });
      const gCone = new THREE.ConeGeometry(1, 2.4, 7), gBall = new THREE.IcosahedronGeometry(1, 1), gTrunk = new THREE.CylinderGeometry(0.13, 0.17, 1, 6);
      const tree = (x, z, k) => {
        const t = new THREE.Group(), pine = rnd() < 0.45, m = leaf[Math.floor(rnd() * leaf.length)];
        const tr = new THREE.Mesh(gTrunk, trunkM); tr.scale.y = 0.9 * k; tr.position.y = 0.45 * k; tr.castShadow = true; t.add(tr);
        if (pine) { for (let i = 0; i < 2; i++) { const c = new THREE.Mesh(gCone, m); c.scale.set(0.95 * k * (1 - i * 0.3), k * (1 - i * 0.15), 0.95 * k * (1 - i * 0.3)); c.position.y = (1.3 + i * 1.05) * k; c.castShadow = true; t.add(c); } }
        else { const b = new THREE.Mesh(gBall, m); b.scale.set(0.95 * k, 0.85 * k, 0.95 * k); b.position.y = 1.7 * k; b.castShadow = true; t.add(b); }
        t.position.set(x, 0, z); t.rotation.y = rnd() * 6.28; group.add(t);
      };
      for (let i = 0, n = 0; i < 240 && n < 34; i++) { const an = rnd() * 6.2832, r = R0 * (0.72 + rnd() * 0.95), x = mxc + Math.cos(an) * r * 1.15, z = mzc + Math.sin(an) * r; if (keep(x, z)) continue; tree(x, z, 0.8 + rnd() * 0.7); n++; }
      const bushM = new THREE.MeshStandardMaterial({ color: dark ? 0x2a6a3c : 0x58b56c, roughness: 1, flatShading: true });
      for (let i = 0, n = 0; i < 160 && n < 18; i++) { const an = rnd() * 6.2832, r = R0 * (0.5 + rnd() * 0.5), x = mxc + Math.cos(an) * r * 1.1, z = mzc + Math.sin(an) * r; if (keep(x, z, 1.4)) continue; const b = new THREE.Mesh(gBall, bushM); const k = 0.35 + rnd() * 0.35; b.scale.set(k * 1.3, k, k * 1.3); b.position.set(x, k * 0.6, z); b.castShadow = true; group.add(b); n++; }
      // low hills far away, bluer with the distance, so the building is not in the void
      for (let i = 0; i < 16; i++) { const an = (i / 16) * 6.2832 + rnd() * 0.3, r = R0 * (2.05 + rnd() * 0.5), w = R0 * (0.5 + rnd() * 0.4), hh = 1.6 + rnd() * 2.2;
        const hl = new THREE.Mesh(gBall, new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? 0x2a4f46 : 0x6fae9a).lerp(new THREE.Color(dark ? 0x1b2447 : 0x9cc4e4), 0.25 + rnd() * 0.3), roughness: 1, flatShading: true }));
        hl.scale.set(w, hh, w * 0.9); hl.position.set(mxc + Math.cos(an) * r * 1.15, -hh * 0.35, mzc + Math.sin(an) * r); group.add(hl); }
    }
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(span * 3 + 20, span * 3 + 20), new THREE.ShadowMaterial({ opacity: dark ? 0.5 : 0.2 }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(mxc, -0.01, mzc); ground.receiveShadow = true; group.add(ground);

    if (blobs.length) {   // all the soft floor shadows are one single mesh
      const pos = [], uv = [], idx = [];
      blobs.forEach(([x, y, z, w, dd, a], i) => { const hw = w / 2, hd = dd / 2; pos.push(x - hw, y, z - hd, x + hw, y, z - hd, x + hw, y, z + hd, x - hw, y, z + hd); uv.push(0, 0, 1, 0, 1, 1, 0, 1); idx.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2); });
      const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); bg.setIndex(idx);
      const bm = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: dark ? 0.7 : 0.55 })); bm.renderOrder = 1; bm.userData.keep = true; group.add(bm);
    }
    skyM = K.pour(group).sky || null; mergeStatic(group, new Set(hits));
    scene.add(group, live); wake(); group.updateMatrixWorld(true); group.updateMatrixWorld = () => {};   // the building never moves: its positions are computed once
    const H = Math.max(bounds.maxY, FH * 2);
    sunC = { x: mxc, z: mzc, span, H }; sun.target.position.set(mxc, H * 0.4, mzc); applySky();
    const sc = sun.shadow.camera, ext = Math.max(span, H) * 1.3 + 4; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
    const old = view; rainSet(true); view = { cx: mxc, cy: H * 0.46, cz: mzc, dist: Math.max(bw * 2.0, bd * 2.4, H * 2.15) + 5 };
    controls.minDistance = 2.2; view.r = Math.hypot(bw / 2, H * 0.55, bd / 2); controls.maxDistance = view.dist * 1.8;
    renderer.shadowMap.needsUpdate = true;
    if (first) resetView(false);   // first drawing only: later redraws keep the angle the owner chose
    else if (Math.abs(old.cy - view.cy) > 0.01 || Math.abs(old.cx - view.cx) > 0.01) controls.target.set(view.cx, view.cy, view.cz);
    regain(Math.abs(old.cy - view.cy) > 0.01 || Math.abs(old.cx - view.cx) > 0.01);
    lod(true); portFind();
  }

  // ---------- the live layer ----------
  const AMBER = new THREE.Color(0xf59e0b), HITM = new THREE.MeshBasicMaterial(), UP = new THREE.Vector3(0, 1, 0);
  // the arms, the hands and the eyes of everybody are three single drawings: each person only moves his own
  let arms = null, palms = null, eyes = null; const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _k = new THREE.Vector3(), ARM = 0.26;
  function crowd(n) {
    const mk = (g, c, rough) => { const m = new THREE.InstancedMesh(g, fill(new THREE.MeshStandardMaterial({ color: c, roughness: rough })), Math.max(1, n * 2)); m.count = n * 2; m.frustumCulled = false; m.receiveShadow = true; live.add(m); return m; };
    arms = mk(new THREE.CapsuleGeometry(0.048, ARM - 0.05, 3, 9), 0xffffff, 0.95); palms = mk(new THREE.SphereGeometry(0.055, 12, 9), 0xffffff, 0.6); eyes = mk(new THREE.SphereGeometry(1, 10, 8), 0x1b1d1c, 0.3);
    anim.push((t) => { let on = false; for (const s of seats) { const p = (t + s.h % 97 * 0.13) % (3.4 + s.h % 5 * 0.6), shut = p < 0.14; if (shut !== !!s.shut) { s.shut = shut; look(s, shut ? 0.12 : 1); on = true; } } if (on) eyes.instanceMatrix.needsUpdate = true; });
  }
  function look(s, open) { const [x, y, z] = BODY.eye; for (const i of [0, 1]) eyes.setMatrixAt(s.n * 2 + i, _m4.makeScale(0.021 * s.sc, 0.034 * s.sc * open, 0.012 * s.sc).setPosition(s.pos.x + (i ? x : -x) * s.sc, s.pos.y + y * s.sc, s.pos.z + z * s.sc)); }
  function arm(s, i, x, y, z) {   // from the shoulder to the hand, in the measures of the person
    const k = s.sc; _a.set((i ? 1 : -1) * BODY.shoulder[0], BODY.shoulder[1], 0); _b.set(x, y, z).sub(_a); const l = _b.length(); _q4.setFromUnitVectors(UP, _b.divideScalar(l)); _a.addScaledVector(_b, l / 2).multiplyScalar(k).add(s.pos);
    arms.setMatrixAt(s.n * 2 + i, _m4.compose(_a, _q4, _k.set(k, l / ARM * k, k))); palms.setMatrixAt(s.n * 2 + i, _m4.makeScale(k, k, k).setPosition(s.pos.x + x * k, s.pos.y + y * k, s.pos.z + z * k)); arms.instanceMatrix.needsUpdate = palms.instanceMatrix.needsUpdate = true;
  }
  function setSeat(s, emp) {   // one person: working, mail waiting, or waiting for the owner. Nothing else is touched
    const asks = emp.asks || 0, k = `${emp.working ? 1 : 0}${emp.pending ? 1 : 0}|${asks}`; s.emp = emp; if (k === s.sig) return; s.sig = k;
    s.sm.emissive.set(emp.working ? s.tint : emp.pending ? 0x93c5fd : 0x334155); s.sm.emissiveIntensity = emp.working ? 1.4 : emp.pending ? 0.9 : s.lit ? 0.12 : 0.02;
    if (s.dyn) { dropPart(s.dyn); s.dyn = s.bub = null; } s.tick = null;
    if (!s.ready) { s.ready = true; const c = new THREE.Color(s.skin).multiplyScalar(s.dim), b = s.body.clone().multiplyScalar(s.dim); for (const i of [0, 1]) { arms.setColorAt(s.n * 2 + i, b); palms.setColorAt(s.n * 2 + i, c); } look(s, 1); }
    const rest = s.h % 3, py = TOP + 0.045; arm(s, 0, -0.13, rest === 1 ? 0.55 : py, rest === 1 ? 0.17 : 0.27); arm(s, 1, 0.13, rest === 2 ? 0.55 : py, rest === 2 ? 0.17 : 0.27);
    if (!emp.working && !asks) return;
    const g = s.dyn = new THREE.Group(), fs = []; g.position.copy(s.pos); g.scale.setScalar(s.sc); live.add(g);
    if (emp.working) {   // the hands move on the keyboard
      for (const i of asks ? [0] : [0, 1]) fs.push((t) => arm(s, i, (i ? 1 : -1) * 0.1 + Math.sin(t * 5 + s.h + i) * 0.02, py + Math.max(0, Math.sin(t * 11 + s.h + i * 1.7)) * 0.035, 0.31));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 8, 40), new THREE.MeshBasicMaterial({ color: s.nc, transparent: true, opacity: 0.95 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.105; g.add(ring); fs.push((t) => { ring.material.opacity = 0.75 + Math.sin(t * 3 + s.h) * 0.2; });
      fs.push((t) => { s.sm.emissiveIntensity = 1.1 + Math.sin(t * 3 + s.h) * 0.4; });
    }
    if (asks) {   // the hand goes up
      fs.push((t) => arm(s, 1, 0.36 + Math.sin(t * 2.4 + s.h) * 0.06, 1.34, 0.05));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 8, 40), new THREE.MeshBasicMaterial({ color: AMBER })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.11; g.add(ring);
    }
    const bub = s.bub = sprite(asks ? askTex() : bubbleTex(), asks ? 0.85 : 0.75, 1); bub.userData = { w: asks ? 0.85 : 0.75, low: asks ? 1.6 : 1.55 }; const at = (t) => { bub.position.y = bub.userData.low + bub.scale.y / 2 + Math.sin(t * 2.2 + s.h) * 0.04; }; bub.position.x = 0; for (const f of fs) f(0); at(0); bub.renderOrder = 12; g.add(bub); fs.push(at);
    s.tick = (t) => { for (const f of fs) f(t); };
  }
  function dropPart(o) { o.traverse((x) => { if (x.isMesh) x.geometry.dispose(); if (x.material) { if (x.material.map && !x.material.map.userData.shared) x.material.map.dispose(); x.material.dispose(); } }); o.removeFromParent(); }
  function setRoom(r, o) {   // one room: the signs (from afar and from near) and the amber light when somebody waits for the owner
    const L = words, n = o.employees === undefined ? (o.team || []).length : o.employees, asks = (o.team || []).reduce((a, e) => a + (e.asks ? 1 : 0), 0), name = r.type === 'management' ? L.management : o.name;
    const k = [name, n, o.working || 0, o.tasks || 0, asks, o.open].join('|'); if (k === r.sig) return; r.sig = k; r.asks = asks;
    const wk = o.working ? ` · ${o.working} ${L.working}` : '', wt = asks ? (asks === 1 ? L.waiting1 : L.waiting).replace('{n}', asks) : '', wait = wt && ` · ${wt}`; r.hit.userData.line = `${n} ${L.employees} · ${o.open ? L.open : L.closed}${wk}${wait}${o.tasks ? ` · ${o.tasks} ${L.tasks}` : ''}`;   // the open tasks are always here, also when the sign has no room for them
    for (const q of ['far', 'close']) if (r[q]) { dropPart(r[q]); r[q] = null; }
    const fw = Math.min(4.15, r.w - 0.1), top = r.c.y + FH - SLAB - 0.06, zf = r.c.z + RD / 2 + 0.15;
    r.far = sprite(farTexture(name, o.working || 0, asks, !!o.open), fw, 112 / 640); r.far.renderOrder = 13; r.far.position.set(r.c.x, top - fw * 112 / 1280, zf);
    const ls = [name, `${n} ${L.employees}${wk}`]; if (asks) ls.push(wt); else if (o.tasks) ls.push(`${o.tasks} ${L.tasks}`);
    const ch = ls.length > 2 ? 190 : 150; r.close = sprite(labelTexture(ls, { bg: asks ? 'rgba(69,39,4,.92)' : 'rgba(15,23,42,.82)', w: 512, h: ch }), 1.9, ch / 512); r.close.userData = { top, ratio: ch / 512 }; r.close.position.set(r.c.x, top, zf);
    r.far.visible = !r.near; r.close.visible = r.near; live.add(r.far, r.close);
    if (!asks) { if (r.glow) { dropPart(r.glow); r.glow = r.tick = null; } return; }
    if (r.glow) return;
    const g = r.glow = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: AMBER, transparent: true, opacity: 0.34, depthWrite: false }), edge = new THREE.MeshBasicMaterial({ color: AMBER });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(r.w, RD - 0.12), m); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.062; fl.renderOrder = 2;
    const wl = new THREE.Mesh(new THREE.PlaneGeometry(r.w, FH - SLAB - 0.15), m); wl.position.set(0, (FH - SLAB) / 2, -RD / 2 + 0.091); wl.renderOrder = 2;
    const H1 = FH - SLAB, zz = RD / 2 + 0.06; for (const [w, h, x, y] of [[r.w, 0.07, 0, 0.03], [r.w, 0.07, 0, H1 - 0.03], [0.07, H1, -r.w / 2, H1 / 2], [0.07, H1, r.w / 2, H1 / 2]]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), edge); b.position.set(x, y, zz); g.add(b); }
    g.add(fl, wl); g.position.copy(r.c); live.add(g); r.tick = (t) => { m.opacity = 0.32 + Math.sin(t * 2) * 0.08; };
  }
  function wake() { ticks = []; for (const s of seats) if (s.tick) ticks.push(s.tick); for (const r of rooms) if (r.tick) ticks.push(r.tick); }
  // the same building with somebody who starts, stops, or raises a hand: only that person and that room change
  const LIVE = new Set(['working', 'pending', 'asks', 'tasks']), still3 = (d) => JSON.stringify(d, (k, v) => (LIVE.has(k) && typeof v !== 'string' ? undefined : v));
  function refresh(d) {
    words = d.labels; const by = new Map([['@', d.penthouse || { team: [] }]]); for (const o of d.offices || []) by.set(o.id, o); for (const a of d.annexes || []) for (const o of a.offices) by.set(o.id, o);
    for (const r of rooms) { const o = by.get(r.key); if (o) setRoom(r, o); }
    for (const s of seats) { const o = by.get(s.room.key), e = o && (o.team || [])[s.i]; if (e) setSeat(s, e); }
    if (port) port.due = true; wake(); lod(true); if (hover && lastEv) setHover(hover, lastEv); card();
  }
  // how far the eye is from each room decides what is written on it: from afar a large name, from near the details and the names of the people
  function lod(force) {
    for (const r of rooms) {
      const d = camera.position.distanceTo(r.c), near = d < (r.near ? 18.5 : 17); if (near) { const k = Math.min(1, Math.max(0.4, d / 15)), q = r.close; q.scale.set(1.9 * k, 1.9 * k * q.userData.ratio, 1); q.position.y = q.userData.top - q.scale.y / 2; for (const s of seats) if (s.room === r && s.bub) s.bub.scale.setScalar(s.bub.userData.w * k); for (const s of seats) if (s.room === r && s.tag) { const u = s.tag.userData.w * k * 1.15; s.tag.scale.set(u, u * s.tag.userData.ratio, 1); } }
      else if (r.near) for (const s of seats) if (s.room === r && s.bub) s.bub.scale.setScalar(s.bub.userData.w);
      if (near === r.near && !force) continue; const again = near && !r.near; r.near = near; for (const o of r.detail) o.visible = near; r.far.visible = !near; r.close.visible = near;
      for (const s of seats) if (s.room === r) { if (near && !s.tag) { const tx = tagTexture(s.emp.name || ''), c = tx.image; s.tag = sprite(tx, 0.1, 1); s.tag.userData = { w: c.width / 340, ratio: c.height / c.width }; s.tag.position.set(s.pos.x, s.pos.y + 0.38, s.pos.z + 0.72); live.add(s.tag); } if (s.tag) s.tag.visible = near; }
      if (again) { lod(); return; }   // the new name tags get their size
    }
  }
  // zooming towards the pointer moves the centre: on the way back it returns to the middle of the building by itself
  function tether() {
    const c = new THREE.Vector3(view.cx, view.cy, view.cz), off = controls.target.clone().sub(c), dist = camera.position.distanceTo(controls.target), k = Math.min(1, Math.max(0, (dist - 6) / Math.max(1, view.dist * 0.95 - 6))), max = (view.r || 0) * 1.25 * (1 - k);
    if (off.length() <= max + 0.001) return; const mv = off.clone().setLength(max).sub(off); controls.target.add(mv); camera.position.add(mv);
  }
  let glide = null;
  function glideTo(p1, t1) {
    setHover(null);
    if (still) { camera.position.copy(p1); controls.target.copy(t1); controls.update(); dirty = true; return; }
    glide = { t: performance.now(), p0: camera.position.clone(), t0: controls.target.clone(), p1, t1 }; lastAct = performance.now(); dirty = true;
  }
  function stepGlide(now) { const g = glide, k = Math.min(1, (now - g.t) / 800), e = k * k * (3 - 2 * k); camera.position.lerpVectors(g.p0, g.p1, e); controls.target.lerpVectors(g.t0, g.t1, e); lastAct = now; if (k === 1) glide = null; }
  let turn = -1;
  function nextAsk() {   // the camera goes to the next person who waits for the owner
    const list = seats.filter((s) => s.emp.asks).concat(rooms.filter((r) => r.asks && !seats.some((s) => s.room === r && s.emp.asks))); if (!list.length || zoom) return false;
    turn = (turn + 1) % list.length; focusOn(list[turn]); return true;
  }

  // ---------- walking around: a click takes you there, it never opens anything. What opens is the button of the small card (or a double click) ----------
  let focus = null;   // the room or the person in front of the eye
  const isSeat = (x) => !!(x && x.emp);
  function place(x) {   // where the eye stands to look at a room or at a person
    if (isSeat(x)) { const c = x.pos.clone(); c.y += 0.8 * x.sc; return [c.clone().add(new THREE.Vector3(-0.3, 0.3, 1).normalize().multiplyScalar(3.6)), c]; }
    const c = x.c.clone(); c.y += (FH - SLAB) / 2 - 0.2; const k = Math.tan(camera.fov * Math.PI / 360), d = Math.min(16, RD / 2 + Math.max(1.75 / k, (x.w / 2 + 0.3) / (k * camera.aspect)));
    return [c.clone().add(new THREE.Vector3(-0.14, 0.16, 1).normalize().multiplyScalar(d)), c];
  }
  function focusOn(x) { if (!x || zoom) return; focus = x; glideTo(...place(x)); card(); }
  function leave() { focus = null; turn = -1; card(); }
  function back() { if (!focus || zoom) return; if (isSeat(focus)) return focusOn(focus.room); leave(); resetView(); }
  function clear() {   // in the campus the houses are close to each other: the one between the eye and the room in front is not drawn
    const n = campus && focus && !isSeat(focus) ? Math.max(0.5, camera.position.distanceTo(controls.target) - RD / 2 - 1.6) : 0.5; if (Math.abs(n - camera.near) > 0.01) { camera.near = n; camera.updateProjectionMatrix(); dirty = true; }
  }
  const tour = () => [...rooms].sort((a, b) => a.bx - b.bx || (campus ? a.c.z - b.c.z : b.c.y - a.c.y) || a.c.x - b.c.x);   // from the top left, like reading a page
  function step(n) {   // the office next door, or the next person (after the last one of an office, the first of the following)
    const rs = tour(); if (!rs.length) return; if (!focus) return focusOn(rs[0]);
    const list = isSeat(focus) ? rs.flatMap((r) => seats.filter((s) => s.room === r)) : rs; focusOn(list[(list.indexOf(focus) + n + list.length) % list.length]);
  }
  function floor(n) {   // the closest room above (1) or below (-1); in the campus, behind or in front
    if (!focus) return; const f = isSeat(focus) ? focus.room : focus, up = (r) => (campus ? f.c.z - r.c.z : r.c.y - f.c.y) * n;
    const l = rooms.filter((r) => up(r) > 0.5).sort((a, b) => (up(a) + Math.abs(a.c.x - f.c.x) * 0.6) - (up(b) + Math.abs(b.c.x - f.c.x) * 0.6)); if (l[0]) focusOn(l[0]);
  }
  function regain(moved) {   // the building was drawn again: the same room, or the same person, is still in front
    if (!focus) return card(); const f = focus, key = isSeat(f) ? f.room.key : f.key, rm = rooms.find((r) => r.key === key); focus = (rm && isSeat(f) && seats.find((s) => s.room === rm && s.emp.id === f.emp.id)) || rm || null;
    if (!focus) leave(); else if (moved || isSeat(f) !== isSeat(focus)) { const [p, c] = place(focus); glide = null; camera.position.copy(p); controls.target.copy(c); }
    card();
  }
  function open(u) {
    const talk = u.type === 'person' && u.seat.emp.chat, t = u.type === 'person' && !talk ? u.room : null;   // somebody of another app: their office opens
    if (talk) handlers.talk(u.room.key === '@' ? '' : u.room.key, u.seat.emp.id); else if (u.type === 'management' || (t && t.type === 'management')) handlers.management(); else if (u.type === 'new') handlers.newOffice(); else handlers.enter(t ? t.key : u.id);
  }
  const bar = document.createElement('div'); bar.className = 'o3-card'; host.appendChild(bar);
  const ic = (n) => { const i = document.createElement('i'); i.className = 'ph-bold ph-' + n; return i; }, bt = (c, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = c; b.addEventListener('click', (ev) => { ev.stopPropagation(); fn(); if (!inVision() && host.contains(document.activeElement)) cv.focus({ preventScroll: true }); }); return b; };
  const bVisit = bt('go', () => step(1)), bPrev = bt('', () => step(-1)), bNext = bt('', () => step(1)), bOpen = bt('go', () => { if (focus && !zoom) { const m = focus.hit; zoomTo(m, () => open(m.userData)); } }), bBack = bt('', back), txt = document.createElement('div'), tN = document.createElement('b'), tL = document.createElement('span');
  bPrev.append(ic('caret-left')); bNext.append(ic('caret-right')); bBack.append(ic('arrows-in')); txt.className = 't'; txt.append(tN, tL); bar.append(bVisit, bPrev, txt, bNext, bOpen, bBack);
  function card() {
    const f = focus, s = isSeat(f), L = words, set = (e, v) => { if (e.textContent !== v) e.textContent = v; }; bVisit.hidden = !!f; for (const e of [bPrev, txt, bNext, bOpen, bBack]) e.hidden = !f;
    bar.hidden = !rooms.length; if (!f) { if (bVisit.textContent !== L.visit) bVisit.replaceChildren(ic('footprints'), L.visit || ''); return; }
    set(tN, s ? f.emp.name || '' : f.hit.userData.name || ''); set(tL, s ? [f.room.hit.userData.name, f.emp.asks ? L.waits : '', f.emp.working ? L.atWork : f.emp.pending ? `${f.emp.pending} ${L.queued}` : ''].filter(Boolean).join(' · ') : f.hit.userData.line || '');
    const o = s && f.emp.chat ? L.talk : L.openOffice; if (bOpen.textContent !== o) bOpen.replaceChildren(ic(s && f.emp.chat ? 'chat-circle' : 'sign-in'), o);
    for (const [b, v] of [[bPrev, s ? L.prevOne : L.prevOffice], [bNext, s ? L.nextOne : L.nextOffice], [bBack, s ? L.backOffice : L.backAll]]) if (b.title !== v) { b.title = v; b.setAttribute('aria-label', v); }
  }

  function size() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(() => { const a = renderer.domElement.width, b = renderer.domElement.height; size(); dirty = true; if (sig && (a !== renderer.domElement.width || b !== renderer.domElement.height)) draw(); }); ro.observe(host); size();   // a new size empties the picture: drawn again at once, never blank

  // a light outline around the person under the pointer
  const mark = new THREE.Group(); { const mm = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.BackSide }); for (const g of BODY.outline()) { g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()), m = new THREE.Mesh(g.translate(-c.x, -c.y, -c.z), mm); m.position.copy(c); m.scale.setScalar(1.08); mark.add(m); } mark.visible = false; scene.add(mark); }
  function setHover(m, ev) {
    if (hover && hover !== m && hover.userData.edges) { hover.userData.edges.visible = false; hover.material.opacity = 0; }
    hover = m; lastEv = ev || null; mark.visible = false;
    if (m) {
      const u = m.userData, s = u.seat; let name = u.name || '', line = u.line || '';
      if (s) { mark.visible = true; mark.position.copy(s.pos); mark.scale.setScalar(s.sc); name = s.emp.name || ''; line = [s.emp.asks ? words.waits : '', s.emp.working ? words.atWork : s.emp.pending ? `${s.emp.pending} ${words.queued}` : '', words.closer].filter(Boolean).join(' · '); }
      else { u.edges.visible = true; if (u.hc) { m.material.color.copy(u.hc); u.edges.material.color.copy(u.hc); } m.material.opacity = 0.38; }
      tip.hidden = false; tip.innerHTML = ''; const b = document.createElement('b'); b.textContent = name; const sp = document.createElement('span'); sp.textContent = line; tip.append(b, sp); const r = host.getBoundingClientRect(); tip.style.left = Math.min(ev.clientX - r.left + 14, r.width - 190) + 'px'; tip.style.top = (ev.clientY - r.top + 14) + 'px';
    } else tip.hidden = true;
    cv.style.cursor = m ? 'pointer' : 'grab'; dirty = true;
  }
  function pick(ev) {
    const r = cv.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera); ray.near = camera.near;
    const all = ray.intersectObjects(hits, false), first = all.find((x) => !x.object.userData.seat); if (!first) return null;
    const rm = first.object.userData.room, p = rm && all.find((x) => x.object.userData.seat && x.object.userData.room === rm); if (!p) return first.object;   // only the people of the room in front, never through it
    if (ev.coarse || ev.pointerType === 'touch') { const px = 1.3 / (2 * Math.tan(camera.fov * Math.PI / 360) * p.distance) * r.height; if (px < 44) return first.object; }   // a finger on a tiny figure: the room was meant
    return p.object;
  }
  const onMove = (ev) => { if (down) return; const m = pick(ev); setHover(m && focus && m === focus.hit ? null : m, ev); };   // what is already in front stays clear: its name is on the card
  const onDown = (ev) => { glide = null; down = { x: ev.clientX, y: ev.clientY }; renderer.domElement.style.cursor = 'grabbing'; };
  const onUp = (ev) => {
    const d0 = down; down = null; renderer.domElement.style.cursor = 'grab';
    if (!d0 || ev.button > 0 || zoom) return; if (Math.hypot(ev.clientX - d0.x, ev.clientY - d0.y) > 6) { last = null; return; }   // it was a drag: just a rotation
    const now = performance.now(), again = last && now - last.t < 420 && Math.hypot(ev.clientX - last.x, ev.clientY - last.y) < 12 ? last.m : null; last = null;
    if (!inVision()) cv.focus({ preventScroll: true });
    const m = again || pick(ev); if (!m) return; const u = m.userData, x = u.seat || u.room;
    if (u.type === 'new') return handlers.newOffice();
    if (again || (ev.coarse && x === focus)) { glide = null; return zoomTo(m, () => open(u)); }   // a double click opens; with the hand in Vision, a second press
    last = { t: now, x: ev.clientX, y: ev.clientY, m }; if (x !== focus) focusOn(x);
  };
  let last = null;
  // the camera glides into the room that was clicked, then the page opens it; the old view is put back behind the scenes
  let zoom = null;
  function zoomTo(m, go) {
    if (still) return go();
    const box = new THREE.Box3().setFromObject(m), c = box.getCenter(new THREE.Vector3());
    const p0 = camera.position.clone(), t0 = controls.target.clone(), minD = controls.minDistance, [r0, r1] = focus ? place(focus) : [p0, t0];
    const dir = p0.clone().sub(t0).normalize(), p1 = c.clone().add(dir.multiplyScalar(Math.max(box.getSize(new THREE.Vector3()).x, 3) * 0.9));
    controls.minDistance = 0; controls.enabled = false; setHover(null);
    zoom = { t: performance.now(), p0, t0, r0, r1, p1, c, minD, go };
  }
  function stepZoom(now) {
    const z = zoom, k = Math.min(1, (now - z.t) / 420), e = k * k * (3 - 2 * k);
    camera.position.lerpVectors(z.p0, z.p1, e); controls.target.lerpVectors(z.t0, z.c, e);
    cv.style.opacity = String(1 - 0.35 * e);
    if (k < 1) return;
    zoom = null; z.go();
    // the old view comes back only once the overview is hidden (the office has opened), so the far view never flashes in between
    const back = () => { camera.position.copy(z.r0); controls.target.copy(z.r1); controls.minDistance = z.minD; controls.enabled = true; cv.style.opacity = ''; dirty = true; };
    const t0 = performance.now(), poll = () => { if (!host.offsetParent || performance.now() - t0 > 2500) back(); else setTimeout(poll, 80); };
    setTimeout(poll, 120);
  }
  const onLeave = () => { down = null; setHover(null); };
  const cv = renderer.domElement;
  cv.addEventListener('hand', (ev) => {   // Vision with the hand: the light over a room, and the press
    const d = ev.detail; if (!d) return setHover(null); if (down || zoom) return; const p = { clientX: d.x, clientY: d.y, coarse: true }, m = pick(p); if (d.press) { d.done = !!m && m.userData.type !== 'new'; if (d.done) { down = { x: d.x, y: d.y }; onUp(p); } } else if (m !== hover) setHover(m, p);
  });
  cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointerleave', onLeave);
  cv.style.cursor = 'grab'; cv.tabIndex = 0;
  host.addEventListener('keydown', (ev) => {   // Vision has its own keys
    if (inVision() || ev.ctrlKey || ev.metaKey || ev.altKey || !focus) return; const k = ev.key, onB = ev.target.closest && ev.target.closest('button');
    if (k === 'ArrowLeft') step(-1); else if (k === 'ArrowRight') step(1); else if (k === 'ArrowUp') floor(1); else if (k === 'ArrowDown') floor(-1); else if (k === 'Escape') back(); else if (k === 'Enter' && !onB) bOpen.click(); else return;
    ev.preventDefault(); ev.stopPropagation();
  });

  function loop(ms) {
    if (disposed) return; raf = requestAnimationFrame(loop); if (port && !document.hidden) portShot(ms);
    if (document.hidden || !host.offsetParent || !visible) return;   // hidden tab, another screen or scrolled out of view: nothing to draw
    if (!zoom && document.body.classList.contains('vz-move')) return;   // Vision is moving the whole page: the building holds its picture meanwhile
    if (zoom) stepZoom(performance.now());
    else if (!down && !glide && ms - lastAct > 4000 && ms - lastDraw < (ticks.length || rain ? 33 : 80)) return;   // nobody is touching it: 30 frames a second are enough, 12 when nobody works (less heat and battery)
    lastDraw = ms;
    if (glide && !zoom) stepGlide(performance.now());
    const t = ms / 1000, moved = controls.update(), idle = !down && !zoom && ms - lastAct > 4000;
    if (moved && focus && !zoom && !glide && camera.position.distanceTo(controls.target) > view.dist * 0.9) leave();   // moved far away by hand: nobody is in front any more
    clear(); if (moved && !zoom && !glide) tether(); if (moved || zoom || glide || lodLate) { lod(lodLate); lodLate = false; }
    if (idle && (still || !(anim.length + ticks.length)) && !moved && !dirty) return;   // nothing moves and nobody touches it: keep the last picture, zero work
    dirty = false; if (!still) { for (const f of anim) f(t); for (const f of ticks) f(t); }
    draw();
  }
  let visible = true, lastAct = 0, lastDraw = 0, dirty = true;
  const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; if (visible) dirty = true; }) : null; if (io) io.observe(host);
  const act = () => { lastAct = performance.now(); dirty = true; };
  cv.addEventListener('pointermove', act); cv.addEventListener('pointerdown', act); cv.addEventListener('wheel', (ev) => { glide = null; act(ev); }, { passive: true });
  raf = requestAnimationFrame(loop);

  return {
    update(d) { const s = JSON.stringify(d); if (s === sig) return; const f = still3(d); if (sig && f === shapeSig) refresh(d); else { build(d, !sig); shapeSig = f; } sig = s; dirty = true; if (host.offsetParent) draw(); },
    resetView() { leave(); resetView(); }, nextAsk, look: look2,
    setSky(p) { skyP = Object.assign(skyP, p); applySky(); dirty = true; if (port) port.due = true; if (host.offsetParent) draw(); },
    resize() { size(); dirty = true; },
    stats() { const i = renderer.info; return { calls: i.render.calls, triangles: i.render.triangles, geometries: i.memory.geometries, textures: i.memory.textures }; },
    dispose() { disposed = true; cancelAnimationFrame(raf); ro.disconnect(); if (io) io.disconnect(); for (const g of [group, live, ...old3]) if (g) freeGroup(g); dropPart(mark); controls.dispose(); renderer.dispose(); cv.remove(); tip.remove(); bar.remove(); },
  };
}
