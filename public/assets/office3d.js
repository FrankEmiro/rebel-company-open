// The company as a real 3D building (overview). Loaded only when the owner picks the 3D view.
// Uses three.js (MIT, bundled in ./three). No network, no build step.
import * as THREE from './three/three.module.min.js';
import { OrbitControls } from './three/OrbitControls.min.js';
import { FURNITURE } from './furniture.js';

const RW = 4.4, RD = 5, FH = 3.1, SLAB = 0.2;   // room width, depth, floor height, slab thickness
const SKIN = ['#f1c9a5', '#e0a97d', '#c68642', '#8d5524', '#ffdbac', '#a86b45'];
const HAIR = ['#2b1d12', '#5a3a1e', '#a0522d', '#d6b25e', '#1c1c1c', '#7a7a7a', '#b5442c'];
const SHIRTS = ['#38bdf8', '#f472b6', '#facc15', '#4ade80', '#fb923c', '#a78bfa', '#e2e8f0', '#f87171'];   // each person's shirt leans a little towards one of these
const DESK_STYLES = 8;
const DESK_WOODS = [0x9a7b5a, 0xb08d63, 0x6f4e33, 0xc9a577, 0x5a4230, 0xd8c4a0, 0x8c8f94];   // oak, honey, walnut, maple, dark, birch, grey laminate
const SCREEN_TINTS = [0x38bdf8, 0x34d399, 0xfbbf24, 0xa78bfa, 0xf472b6, 0x60a5fa];
const BEZELS = [0x0b1220, 0x1f2937, 0x374151, 0xcbd5e1, 0x0b1220];
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

let _bub = null;
function bubbleTex() {   // one shared texture: a round speech bubble with three dots
  if (_bub) return _bub;
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.strokeStyle = '#334155'; x.lineWidth = 6; x.beginPath(); x.roundRect(8, 14, 112, 72, 30); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(44, 84); x.lineTo(34, 112); x.lineTo(68, 86); x.fill();
  x.fillStyle = '#475569'; for (const dx of [38, 64, 90]) { x.beginPath(); x.arc(dx, 50, 8, 0, 7); x.fill(); }
  _bub = new THREE.CanvasTexture(c); _bub.colorSpace = THREE.SRGBColorSpace; return _bub;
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
    const key = [m.type, m.map ? m.map.uuid : 0, m.color.getHex(), m.emissive ? m.emissive.getHex() : 0, m.emissiveIntensity, m.roughness, m.metalness, m.flatShading, m.side, m.transparent, m.opacity, m.depthWrite, o.castShadow, o.receiveShadow].join('|');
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

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 300);
  const hemi = new THREE.HemisphereLight(0xffffff, dark ? 0x334155 : 0x9aa7b8, dark ? 0.9 : 1.05);   // soft fill light: flatter, less contrast
  scene.add(hemi);
  try { scene.environment = skyEnvironment(renderer, dark); scene.environmentIntensity = dark ? 0.35 : 0.4; } catch (e) { /* no reflections: still fine */ }
  const sun = new THREE.DirectionalLight(0xffffff, dark ? 1.4 : 2.1);
  sun.position.set(-10, 18, 14); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  // wheel zooms only with ctrl/cmd (or a trackpad pinch): a plain scroll keeps scrolling the page
  renderer.domElement.addEventListener('wheel', (ev) => { if (!ev.ctrlKey && !ev.metaKey) ev.stopImmediatePropagation(); }, { capture: true, passive: true });
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = false;
  controls.minPolarAngle = 0.2; controls.maxPolarAngle = Math.PI / 2 - 0.02; controls.rotateSpeed = 0.7;

  let group = null, hits = [], anim = [], sig = '', view = { cx: 0, cy: 3, cz: 0, dist: 20 };
  let hover = null, raf = 0, disposed = false, down = null;
  renderer.autoClear = false;
  function draw() { renderer.clear(); camera.layers.set(0); renderer.render(scene, camera); renderer.clearDepth(); camera.layers.set(1); renderer.render(scene, camera); camera.layers.set(0); }
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();

  function freeGroup(g) {
    g.traverse((o) => { if (o.geometry) o.geometry.dispose(); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) { if (m.map && !m.map.userData.shared) m.map.dispose(); m.dispose(); } });
    scene.remove(g);
  }

  function resetView(animate = true) {
    const az = -0.5, pol = 1.2;   // a three-quarter view from the front-left, slightly above
    camera.position.set(view.cx + view.dist * Math.sin(pol) * Math.sin(az), view.cy + view.dist * Math.cos(pol) * 0.9, view.cz + view.dist * Math.sin(pol) * Math.cos(az));
    controls.target.set(view.cx, view.cy, view.cz); controls.update();
  }

  // the sky: the page tells where the sun (or the moon) is and how bright the day is
  let sunC = null, skyP = { k: 1, x: 0.5, y: 0.7, night: false, warm: 0 };
  const COLD = new THREE.Color(0xa9b8ff), WARM = new THREE.Color(0xffa766), WHITE = new THREE.Color(0xffffff);
  function applySky() {
    const p = skyP; renderer.shadowMap.needsUpdate = true;
    const lvl = p.night ? 0.25 : 0.3 + 0.7 * p.k;   // how much light the sun gives
    sun.intensity = (dark ? 1.4 : 2.1) * lvl * (p.night ? 0.8 : 1) * (1 - (p.dim || 0));   // clouds and rain dim the sun
    sun.color.copy(p.night ? COLD : WHITE).lerp(WARM, p.night ? 0 : p.warm);
    hemi.intensity = (dark ? 0.9 : 1.05) * (p.night ? 0.55 : 0.7 + 0.3 * p.k);
    scene.environmentIntensity = 0.4 * (p.night ? 0.45 : 0.6 + 0.4 * p.k);
    hemi.color.copy(p.night ? COLD : WHITE).lerp(WARM, p.night ? 0 : p.warm * 0.6);
    renderer.toneMappingExposure = (p.night ? 1.05 : 1) * (dimUI ? 0.95 : 1);   // a touch softer next to a dark interface
    if (sunC) { const a = (p.x - 0.5) * 2, e = 0.35 + p.y * 0.65;   // east to west across the sky, higher at midday
      sun.position.set(sunC.x + a * sunC.span * 1.1, sunC.H * 0.6 + (sunC.H * 1.2 + 6) * e, sunC.z + sunC.span * 1.0); }
  }

  function build(d, first) {
    if (group) freeGroup(group);
    group = new THREE.Group(); hits = []; anim = []; hover = null; const blobs = [];
    const accent = new THREE.Color(d.roof || d.accent || '#6366f1');
    const shape = ['loft', 'house', 'campus'].includes(d.shape) ? d.shape : 'tower';
    const offices = d.offices || [], annexes = d.annexes || [];
    const concrete = dark ? 0x2b3140 : 0xe8ecf2, frame = dark ? 0x64748b : 0xc4ccd8;
    const mats = {
      slab: texMat('concrete', 2, { color: shape === 'loft' ? (dark ? 0x6b3426 : 0xb35a3f) : concrete, roughness: 0.85 }),
      frame: new THREE.MeshStandardMaterial({ color: frame, roughness: 0.75, metalness: 0.05 }),
      amber: new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.7, metalness: 0.05 }),
      glass: new THREE.MeshPhysicalMaterial({ color: dark ? 0x7aa7d8 : 0xb9dcff, transparent: true, opacity: dark ? 0.16 : 0.2, roughness: 0.3, metalness: 0, clearcoat: 0.3, depthWrite: false, side: THREE.DoubleSide }),
      glassSide: new THREE.MeshBasicMaterial({ color: dark ? 0x5b86b8 : 0x9cc5ee, transparent: true, opacity: dark ? 0.16 : 0.18, depthWrite: false, side: THREE.DoubleSide }),
      back: texMat('plaster', 2, { color: dark ? 0x141a28 : 0xdde3ee, roughness: 0.9 }),
      wood: texMat('wood', 0.9, { color: 0x9a7b5a, roughness: 0.7 }),
      roof: texMat('tiles', 1.8, { color: accent, roughness: 0.75, metalness: 0 }),
      signMetal: texMat('metal', 1, { color: 0x8d97a8, roughness: 0.38, metalness: 0.75 }),
    };
    const bounds = { minX: 1e9, maxX: -1e9, minZ: 1e9, maxZ: -1e9, maxY: 0 };

    // one structure (the main building, a campus house, or the building of another app), placed at spec.ox / spec.oz
    function building(spec) {
      const COLS = spec.cols, n = spec.offices.length, rows = n ? Math.ceil(n / COLS) : 0, W = COLS * RW, off = spec.lobby ? 0 : 1;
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
      function person(emp, x, y, z, colr, lit) {
        const h = hash(emp.name || 'x'), body = mix(mix(colr, '#ffffff', 0.25), SHIRTS[(h >> 9) % SHIRTS.length], 0.35), sk = SKIN[h % SKIN.length], hr = HAIR[(h >> 4) % HAIR.length], dim = lit ? 1 : 0.55;
        const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(0.94 + ((h >> 14) % 13) * 0.01);
        const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.3, 4, 10), new THREE.MeshStandardMaterial({ color: body.clone().multiplyScalar(dim), emissive: body.clone(), emissiveIntensity: lit ? 0.45 : 0.1, roughness: 0.7 })); torso.position.y = 0.75; torso.castShadow = true;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 20, 16), new THREE.MeshStandardMaterial({ color: new THREE.Color(sk).multiplyScalar(dim), emissive: new THREE.Color(sk), emissiveIntensity: lit ? 0.3 : 0.05, roughness: 0.6 })); head.position.y = 1.13; head.castShadow = true;
        const hair = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: new THREE.Color(hr).multiplyScalar(dim), emissive: new THREE.Color(hr).lerp(new THREE.Color(0xffffff), 0.25), emissiveIntensity: lit ? 0.35 : 0.05, roughness: 0.8 })); hair.position.y = 1.15; hair.rotation.x = -0.25;
        g.add(torso, head, hair); G.add(g); blob(x, y, z, 0.8, 0.8, 0.9);
        if (lit) {   // neon ring on the floor under whoever is in an open room
          const nc = new THREE.Color(colr).lerp(new THREE.Color(0xffffff), 0.12);
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.03, 8, 40), new THREE.MeshBasicMaterial({ color: nc, transparent: true, opacity: emp.working ? 0.95 : 0.6 }));
          ring.rotation.x = Math.PI / 2; ring.position.y = 0.1; g.add(ring);
          const halo = new THREE.Mesh(new THREE.CircleGeometry(0.38, 28), new THREE.MeshBasicMaterial({ color: nc, transparent: true, opacity: 0.16, depthWrite: false }));
          halo.rotation.x = -Math.PI / 2; halo.position.y = 0.09; g.add(halo);
          ring.userData.keep = !!emp.working;
          if (emp.working) anim.push((t) => { ring.material.opacity = 0.75 + Math.sin(t * 3 + h) * 0.2; });
        }
        if (emp.working) {   // a speech bubble with moving dots over whoever is working
          const bub = sprite(bubbleTex(), 0.75, 1); bub.position.set(0, 1.75, 0); bub.renderOrder = 10; bub.material.depthTest = false; g.add(bub);
          anim.push((t) => { bub.position.y = 1.75 + Math.sin(t * 2.2 + h) * 0.04; });
        }
        if (emp.working) { head.userData.keep = hair.userData.keep = true; anim.push((t) => { head.position.y = 1.13 + Math.sin(t * 4 + h) * 0.012; hair.position.y = head.position.y + 0.02; }); }
      }
      // furniture made in Blockbench (assets-src/furniture.bbmodel): boxes read from furniture.js, coloured here by part name, later fused by mergeStatic
      const BOOKS = [0xc2410c, 0x1d4ed8, 0x15803d, 0x7e22ce, 0xb91c1c, 0x0e7490, 0xca8a04, 0x475569];
      function fmat(kind, part, colr) {
        const c = mats._f || (mats._f = {});
        let key, col, rough = 0.75, metal = 0, tk = '', ts = 1;
        if (kind === 'chair') { if (part === 'cushion' || part === 'back') { col = mix(colr, '#1e293b', 0.35).getHex(); key = 'cf' + col; tk = 'fabric'; ts = 0.25; } else { col = 0x334155; metal = 0.3; key = 'cm'; } }
        else if (kind === 'plant') { col = part === 'pot' || part === 'rim' ? 0xc2704a : part === 'soil' ? 0x3b2a20 : part === 'stem' ? 0x3f7d4a : 0x2f9e5a; key = 'p' + col; }
        else if (part.startsWith('book')) { col = BOOKS[(parseInt(part.slice(5), 10) || 0) % BOOKS.length]; key = 'b' + col; }
        else if (part === 'mug') { col = 0xf1f5f9; key = 'mug'; }
        else { col = dark ? 0x7a6247 : 0xb08d63; key = 'sw'; tk = 'wood'; ts = 0.9; }
        return c[key] || (c[key] = tk ? texMat(tk, ts, { color: col, roughness: rough, metalness: metal }) : new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal }));
      }
      function furniture(kind, x, y, z, rotY, sc, colr) {
        const S = 0.04 * sc, g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY;
        for (const [name, x0, y0, z0, x1, y1, z1, ox, oy, oz, rx, ry, rz] of FURNITURE[kind]) {
          const part = name.replace(/^.*\./, ''), geo = new THREE.BoxGeometry((x1 - x0) * S, (y1 - y0) * S, (z1 - z0) * S);
          geo.translate(((x0 + x1) / 2 - ox) * S, ((y0 + y1) / 2 - oy) * S, ((z0 + z1) / 2 - oz) * S);
          const m = new THREE.Mesh(geo, fmat(kind, part, colr)); if (m.material.map) uvBox(geo, 0, 0, 0, m.material.userData.s);
          m.position.set(ox * S, oy * S, oz * S); m.rotation.set(rx * Math.PI / 180, ry * Math.PI / 180, rz * Math.PI / 180, 'ZYX');
          m.castShadow = true; m.receiveShadow = true; g.add(m);
        }
        G.add(g); return g;
      }
      function decor(team, cx, y, half, colr) {   // a plant in a back corner; a bookshelf too when the room has a single row of desks
        const h = hash((team[0] && team[0].name) || 'r' + cx), side = h % 2 ? 1 : -1, zb = -RD / 2 + 0.4;
        furniture('plant', cx + side * (half - 0.35), y, zb, (h >> 3) * 0.7, 1, colr); blob(cx + side * (half - 0.35), y, zb, 0.8, 0.8, 0.7);
        if (team.length <= 3) { furniture('shelf', cx - side * (half - 0.8), y, -RD / 2 + 0.31, 0, 1, colr); blob(cx - side * (half - 0.8), y, -RD / 2 + 0.31, 1.4, 0.7, 0.5); }
      }
      // desks: every employee gets one of these shapes and his own things on it, always the same (chosen from the name)
      function dmat(key, color, roughness = 0.6, metalness = 0, extra = {}) { const c = mats._dk || (mats._dk = {}); return c[key] || (c[key] = new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra })); }
      function deskShape(style, x, y, z, wood, h) {
        const top = y + 0.62, steel = dmat('steel', 0xaeb6c4, 0.35, 0.7), black = dmat('black', 0x2b3240, 0.5, 0.4), white = dmat('white', 0xf1f4f8, 0.55);
        const side = (h >> 4) % 2 ? 1 : -1;
        const legs = (m, w, t) => { for (const i of [-1, 1]) for (const j of [-1, 1]) box(t, 0.6, t, m, x + i * w, y + 0.3, z + j * 0.19); };
        if (style === 0) {   // classic: wooden top on two side panels
          box(0.95, 0.06, 0.5, wood, x, top, z); for (const i of [-1, 1]) box(0.05, 0.6, 0.42, wood, x + i * 0.42, y + 0.3, z);
        } else if (style === 1) {   // white top on thin steel legs
          box(0.98, 0.04, 0.52, white, x, top, z); legs(steel, 0.43, 0.04);
        } else if (style === 2) {   // corner desk: a short return on one side
          box(0.92, 0.05, 0.46, wood, x, top, z); box(0.22, 0.05, 0.4, wood, x + side * 0.46, top, z - 0.4); legs(black, 0.4, 0.05); box(0.05, 0.6, 0.05, black, x + side * 0.53, y + 0.3, z - 0.56);
        } else if (style === 3) {   // with a drawer unit
          box(1.0, 0.06, 0.5, wood, x, top, z); box(0.05, 0.6, 0.42, wood, x - side * 0.44, y + 0.3, z); box(0.26, 0.56, 0.42, white, x + side * 0.33, y + 0.3, z);
          for (const k of [0.14, 0.32, 0.5]) box(0.1, 0.02, 0.02, black, x + side * 0.33, y + k, z - 0.22);
        } else if (style === 4) {   // trestles under a thick top
          box(1.0, 0.07, 0.52, wood, x, top, z);
          for (const i of [-1, 1]) { for (const j of [-1, 1]) { const l = box(0.05, 0.62, 0.05, black, x + i * 0.36, y + 0.3, z + j * 0.13); l.rotation.x = -j * 0.2; } box(0.06, 0.04, 0.3, black, x + i * 0.36, y + 0.2, z); }
        } else if (style === 5) {   // executive: dark top, closed front
          const dark2 = dmat('exec', 0x5a4636, 0.45); box(1.04, 0.08, 0.54, dark2, x, top, z); box(0.96, 0.5, 0.04, dark2, x, y + 0.33, z + 0.22); for (const i of [-1, 1]) box(0.07, 0.6, 0.46, dark2, x + i * 0.46, y + 0.3, z);
        } else if (style === 6) {   // glass top on a steel frame
          box(0.96, 0.035, 0.5, dmat('glass', 0xbfe3ff, 0.1, 0.2, { transparent: true, opacity: 0.55 }), x, top, z); legs(steel, 0.42, 0.035); box(0.88, 0.03, 0.03, steel, x, y + 0.57, z + 0.19);
        } else {   // coloured top on a single central column
          const col = [0x6d8fd6, 0x58b89a, 0xe39a6b, 0xb28ad6, 0xe07b91][(h >> 6) % 5];
          box(0.95, 0.055, 0.5, dmat('pop' + col, col, 0.5), x, top, z); box(0.1, 0.58, 0.1, steel, x, y + 0.3, z + 0.08); box(0.55, 0.035, 0.4, steel, x, y + 0.03, z);
        }
      }
      function screenBox(w, hh, sm, x, y, z, turn = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, 0.03), sm); m.position.set(x, y, z); m.rotation.y = turn; m.castShadow = true; m.userData.keep = true; G.add(m); }
      function deskTop(x, y, z, sm, h) {
        const black = dmat('black', 0x2b3240, 0.5, 0.4), steel = dmat('steel', 0xaeb6c4, 0.35, 0.7), setup = (h >> 9) % 4;
        if (setup === 0) { screenBox(0.46, 0.3, sm, x, y + 0.84, z + 0.1); box(0.04, 0.08, 0.04, black, x, y + 0.67, z + 0.12); }
        else if (setup === 1) { for (const i of [-1, 1]) { screenBox(0.34, 0.24, sm, x + i * 0.17, y + 0.82, z + 0.09, i * 0.22); box(0.04, 0.07, 0.04, black, x + i * 0.17, y + 0.67, z + 0.11); } }   // two screens
        else if (setup === 2) { box(0.32, 0.018, 0.2, steel, x, y + 0.66, z - 0.02); screenBox(0.32, 0.2, sm, x, y + 0.77, z + 0.09); }   // laptop
        else { screenBox(0.62, 0.27, sm, x, y + 0.83, z + 0.1); box(0.05, 0.08, 0.05, black, x, y + 0.67, z + 0.12); box(0.2, 0.015, 0.1, black, x, y + 0.66, z + 0.1); }   // one wide screen
        const side = (h >> 11) % 2 ? 1 : -1, thing = (h >> 13) % 6;
        if (setup !== 1 && setup !== 3) box(0.3, 0.015, 0.11, black, x, y + 0.66, z - (setup === 2 ? 0.06 : 0.12));   // keyboard
        if (thing === 0) box(0.07, 0.09, 0.07, dmat('mug' + ((h >> 16) % 3), [0xf1f5f9, 0xef6461, 0x4f8fd9][(h >> 16) % 3], 0.4), x + side * 0.37, y + 0.695, z - 0.08);
        else if (thing === 1) { for (let k = 0; k < 3; k++) box(0.17 - k * 0.015, 0.03, 0.13, dmat('bk' + k, [0x1d4ed8, 0xca8a04, 0x15803d][k], 0.8), x + side * 0.37, y + 0.665 + k * 0.031, z - 0.02); }
        else if (thing === 2) { box(0.08, 0.07, 0.08, dmat('pot', 0xc2704a, 0.8), x + side * 0.39, y + 0.685, z + 0.08); box(0.13, 0.12, 0.13, dmat('leaf', 0x2f9e5a, 0.8), x + side * 0.39, y + 0.78, z + 0.08); }
        else if (thing === 3) { box(0.1, 0.02, 0.1, black, x + side * 0.4, y + 0.66, z + 0.1); box(0.025, 0.26, 0.025, black, x + side * 0.4, y + 0.79, z + 0.1); box(0.12, 0.06, 0.09, dmat('lamp', 0xfde68a, 0.4, 0, { emissive: 0xfbbf24, emissiveIntensity: 0.8 }), x + side * 0.36, y + 0.93, z + 0.06); }
        else if (thing === 4) { box(0.19, 0.035, 0.25, dmat('paper', 0xfafafa, 0.9), x + side * 0.36, y + 0.668, z - 0.06); box(0.02, 0.012, 0.16, black, x + side * 0.36, y + 0.693, z - 0.06); }
      }
      function desks(team, cx, y, colr, lit) {
        const nn = Math.min(team.length, 6), two = nn > 3;
        team.slice(0, 6).forEach((emp, i) => {
          const row = two ? (i < 3 ? 0 : 1) : 0, inRow = two ? (row === 0 ? 3 : nn - 3) : nn, idx = two ? (row === 0 ? i : i - 3) : i;
          const eh = hash(emp.name || 'x'), jx = ((eh >> 5) % 9 - 4) * 0.02, jz = ((eh >> 9) % 7 - 3) * 0.03;   // every desk sits a little off, so the rows don't look like an assembly line
          const x = cx + (idx - (inRow - 1) / 2) * 1.25 + jx, z = (two ? (row === 0 ? -1.3 : 0.35) : -0.5) + jz;
          blob(x, y, z, 1.5, 1.0, 0.8);
          const dm = (mats._dw || (mats._dw = {}))[eh % DESK_WOODS.length] || (mats._dw[eh % DESK_WOODS.length] = texMat('wood', 0.9, { color: DESK_WOODS[eh % DESK_WOODS.length], roughness: 0.7 }));
          const dh = hash('desk:' + (emp.name || 'x')), style = dh % DESK_STYLES;
          deskShape(style, x, y, z, dm, dh);
          const tint = SCREEN_TINTS[(eh >> 3) % SCREEN_TINTS.length], screenCol = emp.working ? tint : emp.pending ? 0x93c5fd : 0x334155;
          const sm = new THREE.MeshStandardMaterial({ color: BEZELS[(eh >> 7) % BEZELS.length], emissive: screenCol, emissiveMap: screenTex((eh >> 11) % 5), emissiveIntensity: emp.working ? 1.4 : emp.pending ? 0.9 : lit ? 0.12 : 0.02, roughness: 0.3 });
          deskTop(x, y, z, sm, dh);
          if (emp.working) anim.push((t) => { sm.emissiveIntensity = 1.1 + Math.sin(t * 3 + x) * 0.4; });
          furniture('chair', x, y, z - 0.8, ((eh % 7) - 3) * 0.08, 1, mix(colr, SHIRTS[(eh >> 13) % SHIRTS.length], 0.25)); blob(x, y, z - 0.8, 0.7, 0.7, 0.5);
          person(emp, x, y, z - 0.45, colr, lit);
        });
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
        const plate = new THREE.Mesh(new THREE.BoxGeometry(RW - 0.14, 0.05, RD - 0.12), texMat('floor', 2.4, { color: mix(colr, dark ? '#0f172a' : '#ffffff', lit ? 0.55 : 0.8), emissive: colr, emissiveIntensity: lit ? 0.5 : 0, roughness: 0.6 }));
        plate.position.set(cx, y + 0.025, 0); texFit(plate); plate.receiveShadow = true; G.add(plate);
        const wall = new THREE.Mesh(new THREE.BoxGeometry(RW - 0.14, FH - SLAB - 0.15, 0.05), texMat('plaster', 2, { color: mix(colr, dark ? '#0b1020' : '#ffffff', lit ? 0.62 : 0.84), emissive: colr, emissiveIntensity: lit ? 0.75 : 0.02, roughness: 0.8 }));
        wall.position.set(cx, y + (FH - SLAB) / 2, -RD / 2 + 0.06); texFit(wall); G.add(wall);
        if (o.dept) { const strip = new THREE.Mesh(new THREE.BoxGeometry(RW - 0.14, 0.07, 0.3), new THREE.MeshBasicMaterial({ color: o.deptColor || '#6366f1' })); strip.position.set(cx, y + 0.07, RD / 2 - 0.2); G.add(strip); }
        if (col > 0) box(0.05, FH - SLAB, RD, FM, cx - RW / 2, y + (FH - SLAB) / 2, 0, false).material = new THREE.MeshPhysicalMaterial({ color: frame, transparent: true, opacity: 0.35, depthWrite: false });
        desks(o.team || [], cx, y, colr, lit); decor((o.team || []).slice(0, 6), cx, y, RW / 2 - 0.1, colr);
        const lbl = sprite(labelTexture([o.name, `${o.employees} ${d.labels.employees}${o.working ? ' · ' + o.working + ' ' + d.labels.working : ''}`].concat(o.tasks ? [`${o.tasks} ${d.labels.tasks}`] : []), { bg: 'rgba(15,23,42,.82)', w: 512, h: o.tasks ? 190 : 150 }), 2.6, (o.tasks ? 190 : 150) / 512);
        lbl.position.set(cx, y + FH - SLAB - 0.4, RD / 2 + 0.15); G.add(lbl);
        if (lit) { const glow = new THREE.Mesh(new THREE.PlaneGeometry(RW - 0.3, 0.14), new THREE.MeshBasicMaterial({ color: colr, transparent: true, opacity: 0.8 })); glow.position.set(cx, y + FH - SLAB - 0.1, RD / 2 - 0.05); G.add(glow); }
        roomHit(o.id, cx, y + (FH - SLAB) / 2, 0, RW - 0.1, FH - SLAB, RD - 0.1, { type: 'office', hc: colr, name: o.name, line: `${o.employees} ${d.labels.employees} · ${o.open ? d.labels.open : d.labels.closed}${o.working ? ' · ' + o.working + ' ' + d.labels.working : ''}` });
      });
      if (spec.free) for (let i = n; i < rows * COLS; i++) {   // empty places of the last floor
        const col = i % COLS, y = baseY(rows - Math.floor(i / COLS)) + SLAB, cx = -W / 2 + RW * (col + 0.5);
        const f = new THREE.Mesh(new THREE.PlaneGeometry(RW - 0.4, RD - 0.4), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.1, side: THREE.DoubleSide })); f.rotation.x = -Math.PI / 2; f.position.set(cx, y + 0.03, 0); G.add(f);
        const fl = sprite(labelTexture([d.labels.free], { bg: 'rgba(100,116,139,.55)', w: 512, h: 110 }), 2.2, 110 / 512); fl.position.set(cx, y + 1.4, RD / 2 - 0.5); G.add(fl);
        roomHit('', cx, y + (FH - SLAB) / 2, 0, RW - 0.1, FH - SLAB, RD - 0.1, { type: 'new', name: d.labels.newOffice, line: d.labels.free });
      }
      if (spec.pent) {   // management
        const py = floorShell(rows + 1), pt = spec.pent;
        const pplate = new THREE.Mesh(new THREE.BoxGeometry(W - 0.2, 0.05, RD - 0.12), texMat('floor', 2.4, { color: mix(accent, dark ? '#0f172a' : '#ffffff', 0.6), emissive: accent, emissiveIntensity: pt.open ? 0.5 : 0 })); pplate.position.set(0, py + 0.025, 0); texFit(pplate); pplate.receiveShadow = true; G.add(pplate);
        const pwall = new THREE.Mesh(new THREE.BoxGeometry(W - 0.2, FH - SLAB - 0.15, 0.05), texMat('plaster', 2, { color: mix(accent, dark ? '#0b1020' : '#ffffff', pt.open ? 0.62 : 0.84), emissive: accent, emissiveIntensity: pt.open ? 0.75 : 0.02, roughness: 0.8 })); pwall.position.set(0, py + (FH - SLAB) / 2, -RD / 2 + 0.06); texFit(pwall); G.add(pwall);
        if (pt.open) { const pglow = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.4, 0.14), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.8 })); pglow.position.set(0, py + FH - SLAB - 0.1, RD / 2 - 0.05); G.add(pglow); }
        desks((pt.team || []).slice(0, 6), 0, py, accent, !!pt.open); decor((pt.team || []).slice(0, 6), 0, py, W / 2 - 0.2, accent);
        const pl = sprite(labelTexture([d.labels.management, `${(pt.team || []).length} ${d.labels.employees}${pt.working ? ' · ' + pt.working + ' ' + d.labels.working : ''}`], { bg: 'rgba(15,23,42,.82)', w: 512, h: 150 }), Math.min(3.3, W - 0.6), 150 / 512); pl.position.set(0, py + FH - SLAB - 0.4, RD / 2 + 0.15); G.add(pl);
        roomHit('', 0, py + (FH - SLAB) / 2, 0, W - 0.2, FH - SLAB, RD - 0.1, { type: 'management', name: d.labels.management, line: `${(pt.team || []).length} ${d.labels.employees} · ${pt.open ? d.labels.open : d.labels.closed}${pt.working ? ' · ' + pt.working + ' ' + d.labels.working : ''}` });
      }

      // roof
      const top = baseY(rows + (spec.pent ? 2 : 1)), roofW = W + 0.6, roofD = RD + 0.6;
      let roofTop = top;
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
    mergeStatic(group, new Set(hits));
    scene.add(group);
    const H = Math.max(bounds.maxY, FH * 2);
    sunC = { x: mxc, z: mzc, span, H }; sun.target.position.set(mxc, H * 0.4, mzc); applySky();
    const sc = sun.shadow.camera, ext = Math.max(span, H) * 1.3 + 4; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
    const old = view; view = { cx: mxc, cy: H * 0.46, cz: mzc, dist: Math.max(bw * 2.0, bd * 2.4, H * 2.15) + 5 };
    controls.minDistance = view.dist * 0.45; controls.maxDistance = view.dist * 1.8;
    renderer.shadowMap.needsUpdate = true;
    if (first) resetView();   // first drawing only: later redraws keep the angle the owner chose
    else if (Math.abs(old.cy - view.cy) > 0.01 || Math.abs(old.cx - view.cx) > 0.01) controls.target.set(view.cx, view.cy, view.cz);
  }

  function size() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(() => { const a = renderer.domElement.width, b = renderer.domElement.height; size(); dirty = true; if (sig && (a !== renderer.domElement.width || b !== renderer.domElement.height)) draw(); }); ro.observe(host); size();   // a new size empties the picture: drawn again at once, never blank

  function setHover(m, ev) {
    if (hover && hover !== m) { hover.userData.edges.visible = false; hover.material.opacity = 0; }
    const hc = m && (m.userData.hc || null);
    hover = m;
    if (m) { m.userData.edges.visible = true; if (hc) { m.material.color.copy(hc); m.userData.edges.material.color.copy(hc); } m.material.opacity = 0.38;  tip.hidden = false; tip.innerHTML = ''; const b = document.createElement('b'); b.textContent = m.userData.name || ''; const s = document.createElement('span'); s.textContent = m.userData.line || ''; tip.append(b, s); const r = host.getBoundingClientRect(); tip.style.left = Math.min(ev.clientX - r.left + 14, r.width - 190) + 'px'; tip.style.top = (ev.clientY - r.top + 14) + 'px'; }
    else tip.hidden = true;
    renderer.domElement.style.cursor = m ? 'pointer' : 'grab'; dirty = true;
  }
  function pick(ev) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(hits, false)[0]; return hit ? hit.object : null;
  }
  const onMove = (ev) => { if (down) return; setHover(pick(ev), ev); };
  const onDown = (ev) => { down = { x: ev.clientX, y: ev.clientY }; renderer.domElement.style.cursor = 'grabbing'; };
  const onUp = (ev) => {
    const d0 = down; down = null; renderer.domElement.style.cursor = 'grab';
    if (!d0 || Math.hypot(ev.clientX - d0.x, ev.clientY - d0.y) > 6) return;   // it was a drag: just a rotation
    const m = pick(ev); if (!m) return;
    const u = m.userData; if (zoom) return;
    const go = () => { if (u.type === 'office') handlers.enter(u.id); else if (u.type === 'management') handlers.management(); else if (u.type === 'new') handlers.newOffice(); };
    zoomTo(m, go);
  };
  // the camera glides into the room that was clicked, then the page opens it; the old view is put back behind the scenes
  let zoom = null;
  function zoomTo(m, go) {
    if (still) return go();
    const box = new THREE.Box3().setFromObject(m), c = box.getCenter(new THREE.Vector3());
    const p0 = camera.position.clone(), t0 = controls.target.clone(), minD = controls.minDistance;
    const dir = p0.clone().sub(t0).normalize(), p1 = c.clone().add(dir.multiplyScalar(Math.max(box.getSize(new THREE.Vector3()).x, 3) * 0.9));
    controls.minDistance = 0; controls.enabled = false; setHover(null);
    zoom = { t: performance.now(), p0, t0, p1, c, minD, go };
  }
  function stepZoom(now) {
    const z = zoom, k = Math.min(1, (now - z.t) / 420), e = k * k * (3 - 2 * k);
    camera.position.lerpVectors(z.p0, z.p1, e); controls.target.lerpVectors(z.t0, z.c, e);
    cv.style.opacity = String(1 - 0.35 * e);
    if (k < 1) return;
    zoom = null; z.go();
    // the old view comes back only once the overview is hidden (the office has opened), so the far view never flashes in between
    const back = () => { camera.position.copy(z.p0); controls.target.copy(z.t0); controls.minDistance = z.minD; controls.enabled = true; cv.style.opacity = ''; dirty = true; };
    const t0 = performance.now(), poll = () => { if (!host.offsetParent || performance.now() - t0 > 2500) back(); else setTimeout(poll, 80); };
    setTimeout(poll, 120);
  }
  const onLeave = () => { down = null; setHover(null); };
  const cv = renderer.domElement;
  cv.addEventListener('hand', (ev) => {   // Vision with the hand: the light over a room, and the press
    const d = ev.detail; if (!d) return setHover(null); if (down || zoom) return; const p = { clientX: d.x, clientY: d.y }, m = pick(p); if (d.press) { d.done = !!m && m.userData.type !== 'new'; if (d.done) { down = { x: d.x, y: d.y }; onUp(p); } } else if (m !== hover) setHover(m, p);
  });
  cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointerleave', onLeave);
  cv.style.cursor = 'grab';

  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop(ms) {
    if (disposed) return; raf = requestAnimationFrame(loop);
    if (document.hidden || !host.offsetParent || !visible) return;   // hidden tab, another screen or scrolled out of view: nothing to draw
    if (!zoom && document.body.classList.contains('vz-move')) return;   // Vision is moving the whole page: the building holds its picture meanwhile
    if (zoom) stepZoom(performance.now());
    else if (!down && ms - lastAct > 4000 && ms - lastDraw < 33) return;   // nobody is touching it: 30 frames a second are enough (less heat and battery)
    lastDraw = ms;
    const t = ms / 1000, moved = controls.update(), idle = !down && !zoom && ms - lastAct > 4000;
    if (idle && (still || !anim.length) && !moved && !dirty) return;   // nothing moves and nobody touches it: keep the last picture, zero work
    dirty = false; if (!still) for (const f of anim) f(t);
    draw();
  }
  let visible = true, lastAct = 0, lastDraw = 0, dirty = true;
  const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; if (visible) dirty = true; }) : null; if (io) io.observe(host);
  const act = () => { lastAct = performance.now(); dirty = true; };
  cv.addEventListener('pointermove', act); cv.addEventListener('pointerdown', act); cv.addEventListener('wheel', act, { passive: true });
  raf = requestAnimationFrame(loop);

  return {
    update(d) { const s = JSON.stringify(d); if (s === sig) return; build(d, !sig); sig = s; dirty = true; if (host.offsetParent) draw(); },
    resetView() { resetView(); },
    setSky(p) { skyP = Object.assign(skyP, p); applySky(); dirty = true; if (host.offsetParent) draw(); },
    resize() { size(); dirty = true; },
    stats() { const i = renderer.info; return { calls: i.render.calls, triangles: i.render.triangles, geometries: i.memory.geometries, textures: i.memory.textures }; },
    dispose() { disposed = true; cancelAnimationFrame(raf); ro.disconnect(); if (io) io.disconnect(); if (group) freeGroup(group); controls.dispose(); renderer.dispose(); cv.remove(); tip.remove(); },
  };
}
