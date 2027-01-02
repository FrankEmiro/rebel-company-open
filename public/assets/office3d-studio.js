// The people and the furniture of the 3D building, drawn for Rebel Company.
// Everything is a Model: a small object described once (shapes, finishes, paints) and then stamped many times by a Stage,
// which pours all the stamps into a few large meshes. A paint written as a single capital letter is decided at each stamp.
import { faceTraits } from './face-traits.js';
import * as THREE from './three/three.module.min.js';

const PI = Math.PI, V3 = (p) => new THREE.Vector3(...p);
export const INK = { ivory: '#f6f0e4', snow: '#fbfaf6', sand: '#dfc7a0', ash: '#cfae7c', chestnut: '#9b6a43', espresso: '#54382a', night: '#28324a', slate: '#465066', petrol: '#1f6f78', lagoon: '#4aa3a2', brick: '#c4553b', saffron: '#e9a935', olive: '#7f8f4e', rose: '#e7a6a1', air: '#8cc3e6', pearl: '#dadee4', steel: '#a3abb6', lemon: '#f3cf3c', clay: '#bd6b45' };
const GREENS = ['#4e8a5c', '#6ba368', '#3f7350', '#8db86f', '#98ab74'];
const seedOf = (s) => { let n = 7; for (const c of String(s)) n = (Math.imul(n, 131) + c.codePointAt(0)) >>> 0; return n || 1; };
const dice = (seed) => { let n = seed >>> 0 || 1; const roll = () => { n ^= n << 13; n ^= n >>> 17; n ^= n << 5; n >>>= 0; return n / 4294967296; }; roll(); roll(); return roll; };

// ---------- shapes ----------
const shapes = new Map();
function once(key, make) { let g = shapes.get(key); if (!g) { g = make(); if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); shapes.set(key, g); } return g; }
function raw(pos, nor, idx, uv) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (nor) g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); else g.computeVertexNormals(); return g;
}
// how far the skin of a pebble is from its centre, in the direction (x, y, z); n = 2 is an egg, more is squarer
const reach = (x, y, z, a, b, c, n) => (Math.abs(x / a) ** n + Math.abs(y / b) ** n + Math.abs(z / c) ** n) ** (-1 / n);
const pebble = (a, b, c, n = 2.4, q = 12) => once(['pebble', a, b, c, n, q].join(), () => {
  const pos = [], nor = [], idx = [], rows = Math.max(5, Math.round(q * 0.66)), g = (v, r) => Math.sign(v) * Math.abs(v / r) ** (n - 1) / r;
  for (let j = 0; j <= rows; j++) for (let i = 0; i < q; i++) {
    const t = j / rows * PI, f = i / q * 2 * PI, x = Math.sin(t) * Math.sin(f), y = Math.cos(t), z = Math.sin(t) * Math.cos(f), r = reach(x, y, z, a, b, c, n), m = [g(x * r, a), g(y * r, b), g(z * r, c)], l = Math.hypot(...m);
    pos.push(x * r, y * r, z * r); nor.push(m[0] / l, m[1] / l, m[2] / l);
    if (j < rows) { const p = j * q + i, s = j * q + (i + 1) % q; if (j < rows - 1) idx.push(p, p + q, s + q); if (j) idx.push(p, s + q, s); }
  }
  return raw(pos, nor, idx);
});
// a board lying flat: round corners (r) seen from above, soft edges (e) seen from the side
const slab = (w, h, d, r = 0.02, e = 0.008) => once(['slab', w, h, d, r, e].join(), () => {
  r = Math.min(r, w / 2, d / 2); e = Math.min(e, h / 2, r); const plan = [], turns = r > 0.03 ? 5 : 2;
  for (const [cx, cz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let k = 0; k <= turns; k++) { const a = (a0 + k / turns) * PI / 2; plan.push([cx * (w / 2 - r), cz * (d / 2 - r), Math.cos(a), Math.sin(a)]); }
  const rings = []; for (const s of [-1, 1]) for (const k of e ? (s < 0 ? [1, 0.5, 0] : [0, 0.5, 1]) : [0]) { const a = k * PI / 2; rings.push([s * (h / 2 - e + Math.sin(a) * e), r - e + Math.cos(a) * e, Math.cos(a), s * Math.sin(a)]); }
  const n = plan.length, pos = [], nor = [], idx = [];
  for (const [y, out, flat, up] of rings) for (const [x, z, nx, nz] of plan) { pos.push(x + nx * out, y, z + nz * out); nor.push(nx * flat, up, nz * flat); }
  for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < n; i++) { const p = j * n + i, q = j * n + (i + 1) % n; idx.push(p, p + n, q, q, p + n, q + n); }
  for (const [ring, up] of [[0, -1], [rings.length - 1, 1]]) { const base = pos.length / 3; for (let i = 0; i < n; i++) { const k = (ring * n + i) * 3; pos.push(pos[k], pos[k + 1], pos[k + 2]); nor.push(0, up, 0); } for (let i = 1; i + 1 < n; i++) up > 0 ? idx.push(base, base + i + 1, base + i) : idx.push(base, base + i, base + i + 1); }
  return raw(pos, nor, idx);
});
const turned = (profile, q = 16) => once('turned' + q + profile.join(';'), () => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), q));
const bent = (points, r, steps = 8, loop = false) => once(['bent', r, steps, loop, points.join(';')].join(), () => new THREE.TubeGeometry(points.length === 2 ? new THREE.LineCurve3(V3(points[0]), V3(points[1])) : new THREE.CatmullRomCurve3(points.map(V3), loop, 'centripetal'), points.length === 2 ? 1 : steps, r, r > 0.03 ? 8 : 5, loop));
const drum = (r, h, q = 16) => turned([[0, 0], [r, 0], [r, 0.0001], [r, h - 0.0001], [r, h], [0, h]], q);
// a slab that follows a curve: the back of a chair, the front of a desk
const curved = (w, h, t, r, k) => once(['curved', w, h, t, r, k].join(), () => {
  const g = new THREE.BoxGeometry(w, h, t, 10, 4, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i); const ox = Math.max(0, Math.abs(x) - (w / 2 - r)) / r, oy = Math.max(0, Math.abs(y) - (h / 2 - r)) / r, l = Math.max(ox, oy) / (Math.hypot(ox, oy) || 1); if (ox && oy) { x = Math.sign(x) * (w / 2 - r + ox * l * r); y = Math.sign(y) * (h / 2 - r + oy * l * r); } p.setXYZ(i, x, y, p.getZ(i) + k * x * x); }
  g.computeVertexNormals(); return g;
});
// a leaf that starts at the origin, goes up and falls forward (+z); two faces
const leaf = (len, wide, fall) => once(['leaf', len, wide, fall].join(), () => {
  const N = 6, pos = [], idx = []; let y = 0, z = 0;
  for (const side of [0, 1]) { y = z = 0; for (let i = 0; i <= N; i++) { const t = i / N, w = wide / 2 * Math.sin(PI * (0.06 + 0.94 * t) ** 0.8), a = fall * t; pos.push(-w, y, z + w * 0.3, 0, y, z, w, y, z + w * 0.3); y += Math.cos(a) * len / N; z += Math.sin(a) * len / N; } const o = side * (N + 1) * 3; for (let i = 0; i < N; i++) for (const c of [0, 1]) { const p = o + i * 3 + c; side ? idx.push(p, p + 3, p + 1, p + 1, p + 3, p + 4) : idx.push(p, p + 1, p + 3, p + 1, p + 4, p + 3); } }
  return raw(pos, null, idx);
});
function archShape(w, h, inset = 0) { const a = w / 2 - inset, s = new THREE.Shape(), b = -h / 2 + inset; s.moveTo(-a, b); s.lineTo(a, b); s.lineTo(a, h / 2 - w / 2); s.absarc(0, h / 2 - w / 2, a, 0, PI, false); s.lineTo(-a, b); return s; }
const archFrame = (w, h, t, d) => once(['archFrame', w, h, t, d].join(), () => { const s = archShape(w, h); s.holes.push(archShape(w, h, t)); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 9 }); });
const archPane = (w, h) => once(['archPane', w, h].join(), () => new THREE.ShapeGeometry(archShape(w, h), 9));
const sheet = (w, h) => once(['sheet', w, h].join(), () => new THREE.PlaneGeometry(w, h));

// ---------- finishes ----------
const ROUGH = { cloth: 0.98, skin: 0.6, hair: 0.82, wood: 0.58, lacquer: 0.34, clay: 0.9, steel: 0.3, leaf: 0.72, weave: 1, art: 0.8 };
export const lamps = { value: new THREE.Color(1, 1, 1) };   // the light of the lamps: warmer and stronger in the evening
// under a ceiling there is little sky: a part of each colour shines by itself, so that the rooms stay bright and the shades survive
export function glowing(m, k = 0.3) {
  m.onBeforeCompile = (s) => { s.uniforms.uLamps = lamps; s.fragmentShader = 'uniform vec3 uLamps;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uLamps * ${k.toFixed(2)};`); };
  m.customProgramCacheKey = () => 'lamps' + k; return m;
}
const painted = new Map();
function canvas(key, w, h, draw) { if (!painted.has(key)) { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.shared = true; painted.set(key, t); } return painted.get(key); }
const weave = () => canvas('weave', 320, 208, (x) => {   // a flat-woven rug: bands of diamonds between plain stripes, in greys that take the colour of the office
  x.fillStyle = '#efefef'; x.fillRect(0, 0, 320, 208);
  for (let band = 0; band < 5; band++) { const y = 14 + band * 38; x.fillStyle = band % 2 ? '#c4c4c4' : '#dadada'; x.fillRect(0, y, 320, 28); x.fillStyle = band % 2 ? '#f8f8f8' : '#a9a9a9'; for (let i = -1; i < 11; i++) { const c = 16 + i * 32 + (band % 2) * 16; x.beginPath(); x.moveTo(c, y + 3); x.lineTo(c + 11, y + 14); x.lineTo(c, y + 25); x.lineTo(c - 11, y + 14); x.fill(); } }
  x.fillStyle = 'rgba(0,0,0,.045)'; for (let y = 0; y < 208; y += 3) x.fillRect(0, y, 320, 1);
});
const ART = [
  (x) => {   // hills with cypresses
    x.fillStyle = '#f7dfb0'; x.fillRect(0, 0, 180, 240); x.fillStyle = '#e8743f'; x.beginPath(); x.arc(126, 70, 24, 0, 7); x.fill();
    [['#d9a441', 128, 20, 0], ['#8f9c4b', 156, 26, 2], ['#4f6f4a', 190, 18, 4]].forEach(([c, y, a, p]) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, 240); for (let i = 0; i <= 180; i += 6) x.lineTo(i, y + Math.sin(i / 38 + p) * a); x.lineTo(180, 240); x.fill(); });
    x.fillStyle = '#26443a'; for (const [cx, cy, k] of [[40, 150, 1], [58, 158, 0.75], [140, 186, 1.15]]) { x.beginPath(); x.ellipse(cx, cy - 22 * k, 6 * k, 26 * k, 0, 0, 7); x.fill(); }
  },
  (x) => {   // a moka pot
    x.fillStyle = '#1f6f78'; x.fillRect(0, 0, 180, 240); x.fillStyle = '#f3cf3c'; x.beginPath(); x.arc(90, 128, 70, 0, 7); x.fill();
    x.fillStyle = '#eef0f2'; x.beginPath(); x.moveTo(62, 190); x.lineTo(118, 190); x.lineTo(108, 136); x.lineTo(122, 84); x.lineTo(50, 84); x.lineTo(72, 136); x.fill(); x.fillStyle = '#b9c0c8'; x.fillRect(70, 132, 40, 7); x.fillStyle = '#28324a'; x.fillRect(84, 66, 10, 12); x.fillRect(54, 77, 64, 8); x.lineWidth = 9; x.strokeStyle = '#28324a'; x.beginPath(); x.moveTo(118, 92); x.lineTo(142, 96); x.lineTo(134, 136); x.stroke();
  },
  (x) => {   // painted tiles
    x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, 180, 240);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const cx = c * 60 + 30, cy = r * 60 + 30; x.fillStyle = (r + c) % 2 ? '#2f63a8' : '#4aa3a2'; for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; x.beginPath(); x.ellipse(cx + Math.cos(a) * 15, cy + Math.sin(a) * 15, 15, 7, a, 0, 7); x.fill(); } x.fillStyle = '#e9a935'; x.beginPath(); x.arc(cx, cy, 6, 0, 7); x.fill(); x.strokeStyle = '#d4dbe4'; x.lineWidth = 2; x.strokeRect(c * 60, r * 60, 60, 60); }
  },
  (x) => {   // a sail on the sea
    x.fillStyle = '#cfe6ee'; x.fillRect(0, 0, 180, 240); x.fillStyle = '#f6f0e4'; x.beginPath(); x.arc(46, 56, 19, 0, 7); x.fill();
    for (let i = 0; i < 6; i++) { x.fillStyle = ['#8cc3e6', '#5fa6cf', '#3f88b5', '#2f6f9b', '#265b82', '#1f4b6d'][i]; x.fillRect(0, 138 + i * 17, 180, 20); }
    x.fillStyle = '#c4553b'; x.beginPath(); x.moveTo(98, 52); x.lineTo(98, 146); x.lineTo(144, 146); x.fill(); x.fillStyle = '#fbfaf6'; x.beginPath(); x.moveTo(91, 70); x.lineTo(91, 146); x.lineTo(58, 146); x.fill(); x.fillStyle = '#54382a'; x.beginPath(); x.moveTo(52, 152); x.lineTo(150, 152); x.lineTo(132, 168); x.lineTo(66, 168); x.fill();
  }];
function finish(name) {
  if (name === 'glow' || name === 'sky') return new THREE.MeshBasicMaterial({ vertexColors: true });
  const art = name.startsWith('art'), map = art ? canvas(name, 180, 240, ART[+name.slice(3)]) : name === 'weave' ? weave() : null;
  return glowing(new THREE.MeshStandardMaterial({ vertexColors: true, map, roughness: ROUGH[art ? 'art' : name], metalness: name === 'steel' ? 0.55 : 0 }));
}

// ---------- models and the stage ----------
class Model {
  constructor() { this.bits = []; }
  // o: turn [x, y, z], scale (number or [x, y, z]), fine (a small thing, drawn only from near), bare (it casts no shadow)
  add(shape, fin, paint, at = [0, 0, 0], o = {}) {
    const s = o.scale ?? 1, m = new THREE.Matrix4().compose(V3(at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.turn || [0, 0, 0]))), Array.isArray(s) ? V3(s) : new THREE.Vector3(s, s, s));
    this.bits.push({ shape, fin, paint, m, fine: !!o.fine, bare: !!o.bare || !!o.fine || fin === 'glow' || fin === 'sky' }); return this;
  }
  bake() {   // the parts with the same finish become one list of points, ready to be stamped
    const lots = new Map(), v = new THREE.Vector3(), nm = new THREE.Matrix3();
    for (const b of this.bits) {
      const key = b.fin + (b.bare ? '-' : '+') + (b.fine ? 'f' : ''); let l = lots.get(key); if (!l) lots.set(key, l = { key, fin: b.fin, bare: b.bare, fine: b.fine, pos: [], nor: [], uv: [], idx: [], runs: [] });
      const { position: p, normal: n, uv } = b.shape.attributes, base = l.pos.length / 3; nm.getNormalMatrix(b.m);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(b.m); l.pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); l.nor.push(v.x, v.y, v.z); l.uv.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0); }
      for (const i of b.shape.index.array) l.idx.push(i + base); l.runs.push([b.paint, p.count]);
    }
    this.bits = null; return [...lots.values()];
  }
}
const models = new Map();
const model = (key, draw) => { let m = models.get(key); if (!m) { const d = new Model(); draw(d); models.set(key, m = d.bake()); } return m; };

export class Stage {
  constructor() { this.stamps = []; this.ox = this.oz = 0; this.room = null; this.dim = 1; }
  origin(x, z) { this.ox = x; this.oz = z; }
  put(lots, x, y, z, { turn = 0, size = 1, paint = {} } = {}) { const { room, dim } = this; for (const l of lots) this.stamps.push({ l, x: x + this.ox, y, z: z + this.oz, c: Math.cos(turn) * size, s: Math.sin(turn) * size, size, paint, room: l.fine ? room : null, dim }); }
  pour(group) {
    const pools = new Map(), mats = {}, col = new THREE.Color();
    for (const t of this.stamps) { const k = t.l.key + (t.room ? '@' + t.room.n : ''); let p = pools.get(k); if (!p) pools.set(k, p = { l: t.l, room: t.room, list: [], n: 0, m: 0 }); p.list.push(t); p.n += t.l.pos.length / 3; p.m += t.l.idx.length; }
    for (const { l, room, list, n, m } of pools.values()) {
      const mat = mats[l.fin] ||= finish(l.fin), light = l.fin === 'glow' || l.fin === 'sky', P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), U = mat.map ? new Float32Array(n * 2) : null, I = new Uint32Array(m); let at = 0, ix = 0;
      for (const t of list) {
        const { pos, nor, uv, idx, runs } = t.l, k = 1 / t.size;
        for (let i = 0, j = at * 3; i < pos.length; i += 3, j += 3) { P[j] = pos[i] * t.c + pos[i + 2] * t.s + t.x; P[j + 1] = pos[i + 1] * t.size + t.y; P[j + 2] = pos[i + 2] * t.c - pos[i] * t.s + t.z; N[j] = (nor[i] * t.c + nor[i + 2] * t.s) * k; N[j + 1] = nor[i + 1]; N[j + 2] = (nor[i + 2] * t.c - nor[i] * t.s) * k; }
        let j = at * 3; for (const [paint, count] of runs) { col.set(t.paint[paint] || paint); if (!light) col.multiplyScalar(t.dim); for (let i = 0; i < count; i++) { C[j++] = col.r; C[j++] = col.g; C[j++] = col.b; } }
        if (U) U.set(uv, at * 2); for (const i of idx) I[ix++] = i + at; at += pos.length / 3;
      }
      const g = new THREE.BufferGeometry(); for (const [name, a, size] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['uv', U, 2]]) if (a) g.setAttribute(name, new THREE.BufferAttribute(a, size)); g.setIndex(new THREE.BufferAttribute(I, 1));
      const o = new THREE.Mesh(g, mat); o.castShadow = !l.bare; o.receiveShadow = !light; o.userData.keep = true; group.add(o); if (room) { o.visible = false; room.detail.push(o); }
    }
    this.stamps = []; return mats;
  }
}

// ---------- people: sitting, facing +z, the origin on the floor under the seat. Arms and eyes move, so they are drawn elsewhere ----------
const HEAD = [0.188, 0.212, 0.182, 2.5], HY = 1.215;
const skinAt = (x, y, out = 0) => [x, y, HEAD[2] * (1 - Math.abs(x / HEAD[0]) ** HEAD[3] - Math.abs(y / HEAD[1]) ** HEAD[3]) ** (1 / HEAD[3]) + out];
const TORSO = [[0, 0.45], [0.15, 0.455], [0.182, 0.51], [0.172, 0.64], [0.182, 0.78], [0.192, 0.87], [0.172, 0.935], [0.11, 0.98], [0.055, 1.0]];
export const BODY = { shoulder: [0.178, 0.895], head: HY, eye: [0.066, HY + 0.012, skinAt(0.066, 0.012)[2]], outline: () => [turned(TORSO, 18).clone().scale(1, 1, 0.74), pebble(...HEAD, 22).clone().translate(0, HY, 0)] };
// hair, scarves and beards: a skin over the head between two lines. `from` and `to` say, all around (0 = the face), the angle from the top where it starts and ends
function shell(key, { from = () => 0, to, span = PI, puff = 0.08, curl = 0, beat = 7 }) {
  return once('shell' + key, () => {
    const around = span === PI, q = around ? 30 : 15, rows = 9, pos = [], idx = [], w = around ? q : q + 1;
    for (let j = 0; j <= rows; j++) for (let i = 0; i < w; i++) {
      const f = -span + i / q * 2 * span, a = from(f), t = a + (to(f) - a) * j / rows, x = Math.sin(t) * Math.sin(f), y = Math.cos(t), z = Math.sin(t) * Math.cos(f), rim = j === rows || (a && !j) || (!around && (!i || i === q));
      const r = reach(x, y, z, ...HEAD) * (rim ? 0.97 : 1 + puff * Math.min(1, (rows - j) / 1.6) + curl * Math.sin(f * beat + j * 1.3) * Math.sin(t * 8)); pos.push(x * r, y * r, z * r);
      if (j < rows && (around || i < q)) { const p = j * w + i, s = j * w + (i + 1) % w; idx.push(p, p + w, s, s, p + w, s + w); }
    }
    const g = raw(pos, null, idx); if (!from(0)) for (let i = 0; i < w; i++) g.attributes.normal.setXYZ(i, 0, 1, 0); return g;
  });
}
const line = (face, ear, nape, a = 0.8, b = 1.25) => (f) => { const t = Math.abs(f), s = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }; return face + (ear - face) * s((t - a) / (b - a)) + (nape - ear) * s((t - 1.5) / 1); };
const CROP = line(0.92, 1.42, 1.95), TIGHT = line(0.86, 1.5, 2.05);
const HAIR = {   // H = colour of the hair, T = colour of scarves, bands and hats
  crop: (m) => m.add(shell('crop', { to: CROP, puff: 0.07 }), 'hair', 'H'),
  parting: (m) => m.add(shell('parting', { to: (f) => CROP(f) + 0.24 * Math.sin(f) * (Math.abs(f) < 1.4 ? 1 : 0), puff: 0.12 }), 'hair', 'H').add(pebble(0.1, 0.04, 0.07, 2, 10), 'hair', 'H', [-0.05, 0.195, 0.09], { turn: [0.5, 0, 0.35] }),
  bob: (m) => m.add(shell('bob', { to: line(0.98, 2.25, 2.3, 0.72, 0.98), puff: 0.15 }), 'hair', 'H'),
  long: (m) => m.add(shell('long', { to: line(0.9, 2.1, 2.3, 0.78, 1.05), puff: 0.12 }), 'hair', 'H').add(pebble(0.185, 0.22, 0.075, 2.8, 14), 'hair', 'H', [0, -0.19, -0.135], { turn: [0.08, 0, 0] }),
  quiff: (m) => { m.add(shell('crop', { to: CROP, puff: 0.07 }), 'hair', 'H'); for (let i = 0; i < 4; i++) m.add(pebble(0.055, 0.05, 0.085, 2, 9), 'hair', 'H', [-0.085 + i * 0.056, 0.205 + Math.sin(i + 0.6) * 0.02, 0.085], { turn: [-0.55, 0.15 * (1.5 - i), 0] }); },
  knot: (m) => m.add(shell('tight', { to: TIGHT, puff: 0.05 }), 'hair', 'H').add(pebble(0.078, 0.07, 0.078, 2, 12), 'hair', 'H', [0, 0.265, -0.05]).add(turned([[0.045, -0.014], [0.058, 0], [0.045, 0.014]], 12), 'cloth', 'T', [0, 0.212, -0.04]),
  tail: (m) => m.add(shell('tight', { to: TIGHT, puff: 0.05 }), 'hair', 'H').add(bent([[0, 0.1, -0.17], [0, 0.11, -0.25], [0.02, -0.02, -0.3], [0.03, -0.17, -0.27]], 0.048, 8), 'hair', 'H').add(pebble(0.046, 0.05, 0.046, 2, 9), 'hair', 'H', [0.031, -0.18, -0.268]).add(pebble(0.055, 0.055, 0.03, 2, 9), 'cloth', 'T', [0, 0.105, -0.195]),
  cloud: (m) => m.add(shell('cloud', { to: line(0.98, 1.7, 2.1), puff: 0.46, curl: 0.035, beat: 9 }), 'hair', 'H'),
  waves: (m) => m.add(shell('waves', { to: line(0.95, 1.95, 2.2, 0.78, 1.1), puff: 0.2, curl: 0.06, beat: 8 }), 'hair', 'H'),
  veil: (m) => m.add(shell('veil', { to: line(0.86, 2.62, 2.75, 0.86, 1.06), puff: 0.13 }), 'cloth', 'T').add(turned([[0.06, -0.14], [0.155, -0.2], [0.19, -0.265], [0.17, -0.28], [0.06, -0.24]], 18), 'cloth', 'T', [0, 0, 0], { scale: [1, 1, 0.86] }),
  beret: (m) => m.add(shell('crop', { to: CROP, puff: 0.07 }), 'hair', 'H').add(pebble(0.225, 0.06, 0.21, 2.2, 18), 'cloth', 'T', [0.035, 0.185, -0.015], { turn: [-0.12, 0, -0.24] }).add(bent([[0, 0, 0], [0.005, 0.035, 0]], 0.008), 'cloth', 'T', [0.05, 0.238, -0.02]),
  none: () => {},
  // those of the pictures: each one is the closest to a hair style of the generated face
  round: (m) => m.add(shell('round', { to: line(0.9, 1.5, 2.05), puff: 0.17 }), 'hair', 'H'),
  caesar: (m) => m.add(shell('caesar', { to: line(0.99, 1.45, 2.02, 0.55, 1.1), puff: 0.055 }), 'hair', 'H'),
  sides: (m) => m.add(shell('sides', { from: line(1.16, 1.0, 1.0, 0.95, 1.25), to: line(1.16, 1.78, 2.15, 0.95, 1.3), puff: 0.09 }), 'hair', 'H'),
  curls: (m) => { m.add(shell('crop', { to: CROP, puff: 0.07 }), 'hair', 'H'); const r = dice(5); for (let i = 0; i < 26; i++) { const a = i * 2.4, t = 0.16 + Math.sqrt(i / 26) * 1.15, f = Math.cos(a) > 0.3 ? Math.min(t, 0.86) : t, x = Math.sin(f) * Math.sin(a), y = Math.cos(f), z = Math.sin(f) * Math.cos(a), q = reach(x, y, z, ...HEAD) * 1.06; m.add(pebble(0.05, 0.05, 0.05, 2, 8), 'hair', 'H', [x * q, y * q, z * q], { scale: 0.85 + r() * 0.4 }); } },
  locs: (m) => { m.add(shell('crop', { to: CROP, puff: 0.07 }), 'hair', 'H'); for (let i = 0; i < 17; i++) { const f = 1.1 + i / 16 * 4.08, x = Math.sin(f), z = Math.cos(f); m.add(bent([[x * 0.09, 0.2, z * 0.09], [x * 0.19, 0.12, z * 0.185], [x * 0.222, -0.03, z * 0.215], [x * 0.215, -0.13 - (i % 3) * 0.03, z * 0.21]], 0.024, 7), 'hair', 'H'); } },
  mullet: (m) => m.add(shell('mullet', { to: (f) => line(0.94, 1.45, 2.3)(f), puff: 0.14, curl: 0.03 }), 'hair', 'H').add(pebble(0.13, 0.15, 0.06, 2.6, 12), 'hair', 'H', [0, -0.17, -0.15]),
  fringe: (m) => m.add(shell('fringe', { to: line(1.2, 2.25, 2.3, 0.78, 0.98), puff: 0.15 }), 'hair', 'H'),
  big: (m) => m.add(shell('big', { to: line(0.95, 2.25, 2.4, 0.76, 1.05), puff: 0.3, curl: 0.03, beat: 6 }), 'hair', 'H').add(pebble(0.24, 0.24, 0.1, 2.6, 14), 'hair', 'H', [0, -0.19, -0.14]),
  flowers: (m) => { HAIR.knot(m); for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.5; m.add(pebble(0.04, 0.036, 0.04, 2, 9), 'cloth', [INK.rose, INK.lagoon, INK.brick][i % 3], [Math.sin(a) * 0.17, 0.205 - Math.abs(i - 2) * 0.022, 0.03 + Math.cos(a) * 0.05]).add(pebble(0.016, 0.014, 0.016, 2, 7), 'cloth', INK.saffron, [Math.sin(a) * 0.18, 0.226 - Math.abs(i - 2) * 0.018, 0.075 + Math.cos(a) * 0.035], { fine: true }); } },
  band: (m) => { HAIR.cloud(m); m.add(shell('band', { from: line(0.72, 0.72, 0.72), to: line(0.97, 1.0, 1.05), puff: 0.5 }), 'cloth', 'T'); },
  beanie: (m) => m.add(shell('crop', { to: CROP, puff: 0.07 }), 'hair', 'H').add(shell('beanie', { to: line(0.84, 1.16, 1.5), puff: 0.17 }), 'cloth', 'T').add(shell('cuff', { from: line(0.72, 0.98, 1.28), to: line(0.9, 1.22, 1.56), puff: 0.25 }), 'cloth', INK.snow).add(pebble(0.062, 0.06, 0.062, 2, 10), 'cloth', INK.snow, [0, 0.27, -0.01]),
  brim: (m) => m.add(shell('crop', { to: CROP, puff: 0.07 }), 'hair', 'H').add(turned([[0.19, 0.075], [0.33, 0.07], [0.335, 0.08], [0.2, 0.1], [0.19, 0.22], [0.15, 0.265], [0, 0.25]], 24), 'cloth', 'T', [0, 0.04, -0.01], { turn: [-0.1, 0, 0] }).add(turned([[0.205, 0.1], [0.203, 0.14]], 24), 'cloth', INK.night, [0, 0.04, -0.01], { turn: [-0.1, 0, 0] }),
  turban: (m) => { m.add(shell('turban', { to: line(0.84, 1.3, 1.9), puff: 0.24 }), 'cloth', 'T'); for (const s of [-1, 1]) m.add(bent([[s * 0.03, 0.14, 0.2], [s * 0.14, 0.2, 0.14], [s * 0.2, 0.17, -0.02]], 0.03, 8), 'cloth', 'T'); m.add(pebble(0.022, 0.028, 0.014, 2, 9), 'lacquer', INK.saffron, [0, 0.15, 0.226]); },
};
const STYLE = {   // hair of the picture -> hair here
  hat: 'brim', hijab: 'veil', turban: 'turban', winterHat1: 'beanie', winterHat02: 'beanie', winterHat03: 'beanie', winterHat04: 'beanie', bob: 'bob', bun: 'knot', curly: 'cloud', curvy: 'big', dreads: 'locs', frida: 'flowers', fro: 'cloud', froBand: 'band', longButNotTooLong: 'long', miaWallace: 'fringe', shavedSides: 'long', straight01: 'long', straight02: 'long', straightAndStrand: 'long',
  dreads01: 'curls', dreads02: 'curls', frizzle: 'quiff', shaggy: 'round', shaggyMullet: 'mullet', shortCurly: 'parting', shortFlat: 'crop', shortRound: 'round', shortWaved: 'parting', sides: 'sides', theCaesar: 'caesar', theCaesarAndSidePart: 'quiff', bigHair: 'big',
}, DRESS = { blazerAndShirt: 'jacket', blazerAndSweater: 'jacket', collarAndSweater: 'shirt', hoodie: 'hood', overall: 'apron' }, WEAR = { sunglasses: 'shades', wayfarers: 'shades', kurt: 'shades', eyepatch: 'patch' };
const CLOTHES = {   // S = the jumper or the jacket, B = what is under or over it
  jumper: (m) => m.add(turned([[0.06, 0.975], [0.082, 0.99], [0.078, 1.018], [0.058, 1.012]], 14), 'cloth', 'S').add(curved(0.3, 0.05, 0.012, 0.02, -1.4), 'cloth', 'B', [0, 0.75, 0.142], { fine: true }),
  hood: (m) => { m.add(bent([[-0.07, 0.95, 0.09], [-0.135, 0.985, -0.01], [-0.08, 1.0, -0.12], [0.08, 1.0, -0.12], [0.135, 0.985, -0.01], [0.07, 0.95, 0.09]], 0.042, 12), 'cloth', 'S'); for (const s of [-1, 1]) m.add(bent([[s * 0.04, 0.95, 0.118], [s * 0.045, 0.85, 0.15]], 0.006), 'cloth', INK.snow, [0, 0, 0], { fine: true }); m.add(curved(0.18, 0.09, 0.02, 0.03, -1), 'cloth', 'S', [0, 0.6, 0.139]); },
  jacket: (m) => { m.add(pebble(0.062, 0.15, 0.02, 2, 10), 'cloth', INK.snow, [0, 0.85, 0.123], { turn: [-0.06, 0, 0] }); for (const s of [-1, 1]) m.add(slab(0.062, 0.014, 0.23, 0.02, 0.004), 'cloth', 'B', [s * 0.05, 0.85, 0.139], { turn: [PI / 2 - 0.1, -s * 0.3, 0] }); m.add(pebble(0.012, 0.012, 0.006, 2, 7), 'lacquer', INK.espresso, [0, 0.67, 0.131], { fine: true }); },
  shirt: (m) => { for (const s of [-1, 1]) m.add(slab(0.075, 0.014, 0.04, 0.012, 0.005), 'cloth', INK.snow, [s * 0.042, 0.978, 0.078], { turn: [0.9, 0, -s * 0.5] }); m.add(slab(0.036, 0.01, 0.2, 0.012, 0.004), 'cloth', 'B', [0, 0.855, 0.139], { turn: [PI / 2 - 0.12, 0, 0] }).add(pebble(0.02, 0.018, 0.014, 2.4, 8), 'cloth', 'B', [0, 0.958, 0.108]); },
  apron: (m) => { m.add(curved(0.22, 0.26, 0.016, 0.03, -1.1), 'cloth', 'B', [0, 0.7, 0.143]); for (const s of [-1, 1]) m.add(bent([[s * 0.085, 0.82, 0.136], [s * 0.1, 0.94, 0.09], [s * 0.095, 0.97, 0], [s * 0.07, 0.93, -0.1]], 0.014, 8), 'cloth', 'B'); m.add(slab(0.1, 0.012, 0.07, 0.014, 0.004), 'cloth', 'B', [0, 0.66, 0.152], { turn: [PI / 2, 0, 0], fine: true }); },
};
const SKIN = ['#f2cfb4', '#e3ae86', '#c98e62', '#a4683f', '#7a4a30', '#563323'], LOCKS = ['#231a17', '#3f2a20', '#6b4127', '#9a5a30', '#cfa25a', '#a8a39c', '#8c3b2a', '#1b2030'], LEGS = ['#33405c', '#4c5a46', '#6a5647', '#3a3d47', '#8a7a62'], FEET = ['#f3f1ea', '#70432a', '#23262e', '#b5483a'], ACCENT = [INK.petrol, INK.brick, INK.saffron, INK.night, INK.olive, INK.rose];
export function lookOf(name, face) {   // the person of the picture when there is one, otherwise somebody who is always the same for that name
  const me = anybody(name); if (!face) return me; let f; try { const [seed, given] = JSON.parse(face); f = faceTraits(String(seed), given); } catch { return me; }
  const c = (v) => '#' + v; return { ...me, skin: c(f.skinColor), hair: STYLE[f.top] || me.hair, lock: c(f.hairColor), dress: DRESS[f.clothing] || 'jumper', top: f.clothing === 'overall' ? INK.snow : c(f.clothesColor), over: f.clothing === 'overall' ? c(f.clothesColor) : '', accent: c(f.hatColor), beard: !f.facialHair ? '' : f.facialHair.startsWith('mous') ? 'moustache' : f.facialHair === 'beardMajestic' ? 'great' : 'beard', bristle: c(f.facialHairColor), wear: f.accessories ? WEAR[f.accessories] || 'lenses' : me.wear === 'phones' ? 'phones' : '', glass: c(f.accessoriesColor) };
}
function anybody(name) {
  const r = dice(seedOf('face/' + name)), one = (a) => a[Math.floor(r() * a.length)], hair = one(Object.keys(HAIR).flatMap((k) => (k === 'none' || k === 'veil' || k === 'beret' ? [k] : [k, k]))), lock = one(LOCKS);
  return { skin: one(SKIN), hair, lock, dress: one(Object.keys(CLOTHES)), legs: one(LEGS), feet: one(FEET), accent: one(ACCENT), beard: /^(crop|parting|quiff|none|beret)$/.test(hair) && r() < 0.42 ? 'beard' : '', wear: one(['lenses', 'phones', '', '', '', 'lenses']), size: 0.965 + r() * 0.07 };
}
const trim = (c) => { const q = new THREE.Color(c), h = {}; q.getHSL(h); return '#' + q.lerp(new THREE.Color(h.l > 0.45 ? INK.night : INK.snow), 0.3).getHexString(); };   // the details of a garment, darker or lighter than the garment
const dark = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
export function person(S, x, y, z, look, top) {
  const put = (key, draw) => S.put(model(key, draw), x, y, z, { size: look.size, paint }), paint = { K: look.skin, N: dark(look.skin, 0.8), M: dark(look.skin, 0.42), H: look.lock, T: look.accent, S: top, B: look.over ? look.over : look.top ? trim(look.top) : look.accent, L: look.legs, F: look.feet, R: look.bristle || look.lock, G: look.glass || look.accent };
  put('body', (m) => {
    m.add(turned(TORSO, 18), 'cloth', 'S', [0, 0, 0], { scale: [1, 1, 0.74] }).add(pebble(0.178, 0.075, 0.14, 2.6, 14), 'cloth', 'L', [0, 0.46, 0.01]).add(drum(0.056, 0.08, 12), 'skin', 'N', [0, 0.975, 0]);
    for (const s of [-1, 1]) m.add(bent([[s * 0.085, 0.465, 0.02], [s * 0.098, 0.475, 0.2], [s * 0.1, 0.44, 0.3], [s * 0.1, 0.3, 0.325], [s * 0.1, 0.07, 0.315]], 0.06, 10), 'cloth', 'L').add(pebble(0.053, 0.046, 0.1, 2.6, 11), 'lacquer', 'F', [s * 0.102, 0.046, 0.355]).add(slab(0.108, 0.02, 0.2, 0.05, 0), 'lacquer', INK.ivory, [s * 0.102, 0.012, 0.355], { fine: true });
    m.add(pebble(...HEAD, 22), 'skin', 'K', [0, HY, 0]);
    for (const s of [-1, 1]) m.add(pebble(0.026, 0.042, 0.03, 2, 9), 'skin', 'K', [s * 0.187, HY - 0.012, -0.005]).add(bent([skinAt(s * 0.04, 0.067, 0.002), skinAt(s * 0.066, 0.078, 0.003), skinAt(s * 0.094, 0.068, 0.002)], 0.0075, 5), 'hair', 'M', [0, HY, 0], { fine: true });
    m.add(pebble(0.019, 0.027, 0.022, 2, 9), 'skin', 'N', [0, HY - 0.028, HEAD[2] + 0.003]).add(bent([skinAt(-0.042, -0.084), skinAt(0, -0.1, 0.002), skinAt(0.042, -0.084)], 0.0065, 6), 'skin', 'M', [0, HY, 0], { fine: true });
  });
  put('dress/' + look.dress, CLOTHES[look.dress]);
  const onHead = (key, draw) => S.put(model(key, draw), x, y + HY * look.size, z, { size: look.size, paint });
  onHead('hair/' + look.hair, HAIR[look.hair]);
  if (look.beard === 'moustache') onHead('moustache', (m) => { for (const s of [-1, 1]) m.add(bent([skinAt(s * 0.004, -0.06, 0.006), skinAt(s * 0.04, -0.064, 0.008), skinAt(s * 0.078, -0.05, 0.004)], 0.014, 7), 'hair', 'R'); });
  else if (look.beard) { const great = look.beard === 'great'; onHead('beard/' + great, (m) => { m.add(shell('beard', { from: (f) => 2.14 - 0.5 * Math.min(1, Math.abs(f) / 1.1) ** 2, to: () => 2.85, span: 1.32, puff: 0.075 }), 'hair', 'R'); if (great) m.add(pebble(0.12, 0.1, 0.07, 2.4, 12), 'hair', 'R', [0, -0.2, 0.115]); }); }
  if (look.wear === 'lenses') onHead('lenses', (m) => { for (const s of [-1, 1]) { const c = s * 0.07, p = (a, b) => [c + a, 0.01 + b, skinAt(0.066, 0.012)[2] + 0.016 - Math.abs(c + a) * 0.14]; m.add(bent([p(-0.046, -0.03), p(-0.046, 0.032), p(0.046, 0.032), p(0.046, -0.03)], 0.0065, 20, true), 'lacquer', 'G'); m.add(bent([[s * 0.118, 0.028, 0.166], [s * 0.196, 0.03, 0.06], [s * 0.2, 0.022, -0.02]], 0.006, 5), 'lacquer', 'G', [0, 0, 0], { fine: true }); } m.add(bent([[-0.024, 0.022, 0.196], [0.024, 0.022, 0.196]], 0.006), 'lacquer', 'G'); });
  if (look.wear === 'shades') onHead('shades', (m) => { const ez = skinAt(0.066, 0.012)[2] + 0.014; for (const s of [-1, 1]) m.add(pebble(0.06, 0.044, 0.01, 2.8, 14), 'lacquer', 'G', [s * 0.07, 0.01, ez - 0.006], { turn: [0, s * 0.16, 0] }).add(pebble(0.047, 0.032, 0.01, 2.8, 12), 'lacquer', INK.night, [s * 0.071, 0.01, ez], { turn: [0, s * 0.16, 0] }).add(bent([[s * 0.118, 0.028, 0.166], [s * 0.196, 0.03, 0.06], [s * 0.2, 0.022, -0.02]], 0.006, 5), 'lacquer', 'G'); m.add(bent([[-0.118, 0.034, ez - 0.012], [0, 0.036, ez + 0.01], [0.118, 0.034, ez - 0.012]], 0.0075, 8), 'lacquer', 'G'); });
  if (look.wear === 'patch') onHead('patch', (m) => m.add(pebble(0.045, 0.04, 0.012, 2.4, 11), 'cloth', INK.espresso, [-0.068, 0.01, skinAt(0.066, 0.012)[2] + 0.008], { turn: [0, -0.2, 0] }).add(bent([[0.17, 0.12, 0.1], skinAt(0.06, 0.088, 0.006), skinAt(-0.05, 0.035, 0.008)], 0.005, 8), 'cloth', INK.espresso).add(bent([skinAt(-0.09, 0.02, 0.006), [-0.185, 0.03, 0.07], [-0.195, 0.04, 0]], 0.005, 6), 'cloth', INK.espresso));
  if (look.wear === 'phones' && !/veil|cloud|beret|band|beanie|brim|turban|big|locs|flowers/.test(look.hair)) onHead('phones', (m) => { m.add(bent([[-0.222, 0, 0], [-0.19, 0.17, 0], [0, 0.262, 0], [0.19, 0.17, 0], [0.222, 0, 0]], 0.015, 14), 'lacquer', INK.snow); for (const s of [-1, 1]) m.add(pebble(0.032, 0.062, 0.055, 3, 12), 'lacquer', 'T', [s * 0.222, -0.012, 0]); });
}
export const ring = (S, x, y, z, color) => S.put(model('ring', (m) => m.add(once('ring', () => new THREE.RingGeometry(0.4, 0.45, 36)), 'glow', 'C', [0, 0, 0], { turn: [-PI / 2, 0, 0] })), x, y, z, { paint: { C: color } });

// ---------- the desk of a person ----------
export const TOP = 0.69;
const TIMBER = [INK.ash, INK.chestnut, INK.sand, '#b98a5c', INK.ivory, '#6f4a35'], up = [PI / 2, 0, 0];
const DESKS = [
  (m, w) => { m.add(slab(1.04, 0.04, 0.54, 0.16, 0.014), 'wood', w, [0, TOP - 0.02, 0]); for (const s of [-1, 1]) m.add(bent([[s * 0.4, 0.015, -0.2], [s * 0.4, 0.5, -0.2], [s * 0.4, 0.655, -0.11], [s * 0.4, 0.655, 0.11], [s * 0.4, 0.5, 0.2], [s * 0.4, 0.015, 0.2]], 0.018, 14), 'steel', 'C').add(bent([[s * 0.4, 0.018, -0.2], [s * 0.4, 0.018, 0.2]], 0.018), 'steel', 'C'); },
  (m, w) => { m.add(slab(1.06, 0.035, 0.52, 0.02, 0.008), 'wood', w, [0, TOP - 0.018, 0]); for (const s of [-1, 1]) { for (const d of [-1, 1]) for (const e of [-1, 1]) m.add(bent([[s * 0.34 + e * 0.1, 0, d * 0.21], [s * 0.34 + e * 0.07, TOP - 0.04, d * 0.045]], 0.017), 'wood', INK.chestnut); m.add(slab(0.26, 0.04, 0.12, 0.01, 0), 'wood', INK.chestnut, [s * 0.34, TOP - 0.055, 0]); for (const d of [-1, 1]) m.add(bent([[s * 0.34 - 0.09, 0.22, d * 0.158], [s * 0.34 + 0.09, 0.22, d * 0.158]], 0.012), 'wood', INK.chestnut, [0, 0, 0], { bare: true }); } },
  (m, w) => { m.add(slab(1.04, 0.045, 0.54, 0.26, 0.016), 'wood', w, [0, TOP - 0.022, 0]); for (const s of [-1, 1]) m.add(turned([[0.13, 0], [0.13, 0.02], [0.085, 0.12], [0.075, 0.34], [0.1, 0.56], [0.14, 0.645]], 18), 'lacquer', 'C', [s * 0.33, 0, 0]); },
  (m, w) => { m.add(slab(1.06, 0.045, 0.54, 0.05, 0.012), 'wood', w, [0, TOP - 0.022, 0]).add(slab(0.3, 0.52, 0.42, 0.07, 0.02), 'lacquer', 'C', [0.33, 0.35, 0.01]); for (const h of [0.2, 0.36, 0.51]) m.add(pebble(0.045, 0.012, 0.014, 2.4, 8), 'steel', INK.steel, [0.33, h, 0.225], { fine: true }); for (const a of [-1, 1]) for (const b of [-1, 1]) m.add(pebble(0.025, 0.03, 0.025, 2, 7), 'lacquer', INK.night, [0.33 + a * 0.1, 0.045, b * 0.14], { bare: true }); m.add(archFrame(0.46, 0.64, 0.05, 0.05), 'wood', w, [-0.46, 0.32, 0], { turn: [0, PI / 2, 0] }); },
  (m, w) => { m.add(slab(1.06, 0.04, 0.56, 0.12, 0.014), 'wood', w, [0, TOP - 0.02, 0]).add(curved(0.98, 0.56, 0.03, 0.08, -0.35), 'lacquer', 'C', [0, 0.36, 0.25]); for (const s of [-1, 1]) m.add(bent([[s * 0.42, 0, -0.18], [s * 0.42, TOP - 0.04, -0.18]], 0.02), 'steel', INK.steel); m.add(bent([[-0.4, 0.012, 0.16], [0.4, 0.012, 0.16]], 0.014), 'steel', INK.steel, [0, 0, 0], { bare: true }); },
  (m, w) => { m.add(slab(1.08, 0.04, 0.54, 0.08, 0.014), 'wood', w, [0, TOP - 0.02, 0]); for (const s of [-1, 1]) m.add(slab(0.09, 0.62, 0.07, 0.03, 0), 'lacquer', INK.snow, [s * 0.36, 0.33, 0]).add(slab(0.09, 0.03, 0.5, 0.04, 0.01), 'lacquer', INK.snow, [s * 0.36, 0.02, 0]); m.add(slab(0.7, 0.05, 0.04, 0.01, 0), 'lacquer', INK.snow, [0, 0.6, 0]).add(slab(0.1, 0.02, 0.05, 0.02, 0.005), 'lacquer', 'C', [0.3, TOP - 0.05, 0.25], { fine: true }); },
];
const THINGS = [   // what somebody keeps on the desk
  (m) => { m.add(turned([[0, 0], [0.045, 0], [0.066, 0.045], [0.056, 0.05], [0, 0.042]], 14), 'clay', 'C'); for (let i = 0; i < 7; i++) m.add(leaf(0.09, 0.035, 0.7), 'leaf', GREENS[i % 5], [0, 0.04, 0], { turn: [0.35 + (i % 2) * 0.3, i * 0.9, 0, 'YXZ'] }); },
  (m) => { m.add(slab(0.19, 0.012, 0.24, 0.02, 0), 'steel', INK.steel, [0, 0.008, 0]).add(slab(0.16, 0.02, 0.21, 0.004, 0), 'cloth', INK.snow, [0, 0.026, 0], { turn: [0, 0.06, 0] }).add(slab(0.15, 0.012, 0.2, 0.004, 0), 'cloth', INK.rose, [0.005, 0.043, 0], { turn: [0, -0.1, 0], fine: true }); },
  (m) => { m.add(turned([[0, 0], [0.042, 0], [0.032, 0.055], [0.034, 0.06], [0.048, 0.115], [0.01, 0.13], [0, 0.13]], 8), 'steel', INK.pearl).add(pebble(0.01, 0.012, 0.01, 2, 7), 'lacquer', INK.night, [0, 0.14, 0]).add(bent([[0.04, 0.11, 0], [0.082, 0.1, 0], [0.07, 0.05, 0]], 0.007, 6), 'lacquer', INK.night); },
  (m) => { m.add(turned([[0, 0], [0.05, 0], [0.028, 0.03], [0.02, 0.15]], 14), 'lacquer', 'C').add(turned([[0.02, 0.15], [0.1, 0.145], [0.088, 0.19], [0.045, 0.222], [0, 0.23]], 18), 'lacquer', 'C').add(drum(0.075, 0.006, 14), 'glow', '#ffdd9e', [0, 0.139, 0]); },
  (m) => { m.add(slab(0.15, 0.014, 0.18, 0.016, 0.004), 'wood', INK.chestnut, [0, 0.092, 0], { turn: [PI / 2 - 0.2, 0, 0] }).add(sheet(0.115, 0.145), 'art3', INK.snow, [0, 0.0935, 0.009], { turn: [-0.2, 0, 0] }); },
  (m) => { m.add(turned([[0, 0], [0.036, 0], [0.04, 0.095], [0.034, 0.095], [0.032, 0.02]], 12), 'clay', 'C'); [INK.saffron, INK.brick, INK.petrol, INK.night].forEach((c, i) => m.add(bent([[0, 0.02, 0], [Math.sin(i * 1.7) * 0.035, 0.155 + i * 0.008, Math.cos(i * 1.7) * 0.03]], 0.005), 'lacquer', c, [0, 0, 0], { fine: true })); m.add(slab(0.07, 0.008, 0.07, 0.004, 0), 'cloth', INK.lemon, [-0.01, 0.005, -0.11], { turn: [0, 0.4, 0], fine: true }); },
];
export function desk(S, x, y, z, h, color) {
  const k = h % DESKS.length, w = TIMBER[(h >>> 4) % TIMBER.length], side = (h >>> 9) % 2 ? 1 : -1, C = ACCENT[(h >>> 7) % 5];
  S.put(model(`desk/${k}/${w}`, (m) => DESKS[k](m, w)), x, y, z, { paint: { C: color } });
  S.put(model('keys', (m) => { m.add(slab(0.33, 0.016, 0.115, 0.022, 0.005), 'lacquer', INK.pearl, [0, 0.01, 0]); for (let r = 0; r < 3; r++) m.add(slab(0.29, 0.005, 0.022, 0.006, 0), 'lacquer', INK.snow, [0, 0.02, -0.032 + r * 0.032], { fine: true }); m.add(pebble(0.026, 0.016, 0.04, 2.4, 9), 'lacquer', INK.pearl, [0.235, 0.012, 0]); }), x, y + TOP, z - 0.15);
  S.put(model('cup', (m) => m.add(turned([[0, 0], [0.03, 0], [0.056, 0.01], [0.052, 0.013], [0, 0.008]], 14), 'clay', INK.snow).add(turned([[0.018, 0.01], [0.034, 0.03], [0.037, 0.06], [0.031, 0.06], [0.028, 0.045], [0, 0.045]], 12), 'clay', 'C').add(bent([[0.034, 0.052, 0], [0.056, 0.045, 0], [0.034, 0.024, 0]], 0.005, 5), 'clay', 'C', [0, 0, 0], { fine: true }).add(drum(0.03, 0.002, 10), 'lacquer', INK.espresso, [0, 0.046, 0], { fine: true })), x - side * 0.4, y + TOP, z - 0.1, { turn: h % 6, paint: { C } });
  const t = (h >>> 11) % THINGS.length; S.put(model('thing/' + t, THINGS[t]), x + side * 0.41, y + TOP, z + 0.08, { turn: side * -0.25, paint: { C } });
}
const standing = (m, w, h, at, turn = 0) => m.add(slab(w + 0.032, 0.024, h + 0.032, 0.02, 0.006), 'lacquer', INK.slate, at, { turn: [PI / 2, 0, turn], bare: false });
const SCREENS = {   // stands and frames; the lit panels are [x, height, width, height of the panel, turn]
  one: [(m) => { standing(m, 0.42, 0.24, [0, 0.19, 0]); m.add(turned([[0, 0], [0.1, 0], [0.095, 0.01], [0.016, 0.018], [0.014, 0.08]], 16), 'lacquer', INK.slate); }, [[0, 0.19, 0.42, 0.24, 0]]],
  pair: [(m) => { for (const s of [-1, 1]) m.add(turned([[0, 0], [0.075, 0], [0.07, 0.01], [0.014, 0.016], [0.012, 0.1]], 14), 'lacquer', INK.slate, [s * 0.19, 0, 0]); }, [[-0.19, 0.175, 0.32, 0.2, 0.22], [0.19, 0.175, 0.32, 0.2, -0.22]]],
  wide: [(m) => { standing(m, 0.6, 0.21, [0, 0.175, 0]); m.add(slab(0.3, 0.014, 0.13, 0.06, 0.005), 'lacquer', INK.slate, [0, 0.008, 0]).add(bent([[0, 0, -0.01], [0, 0.08, -0.01]], 0.016), 'lacquer', INK.slate); }, [[0, 0.175, 0.6, 0.21, 0]]],
  lap: [(m) => { m.add(slab(0.34, 0.014, 0.22, 0.02, 0.005), 'steel', INK.steel, [0, 0.055, -0.06]); for (const s of [-1, 1]) m.add(bent([[s * 0.12, 0.002, -0.14], [s * 0.12, 0.05, 0.02], [s * 0.12, 0.002, 0.03]], 0.007, 6), 'steel', INK.steel); m.add(slab(0.34, 0.016, 0.23, 0.02, 0.005), 'steel', INK.pearl, [0, 0.178, 0.045], { turn: [PI / 2, 0, 0] }); }, [[0, 0.178, 0.3, 0.19, 0, 0.045]]],
};
export function screens(S, x, y, z, h) {
  const kind = ['one', 'pair', 'lap', 'wide', 'lap'][(h >>> 14) % 5], [draw, panels] = SCREENS[kind]; S.put(model('screen/' + kind, draw), x, y + TOP, z + 0.15);
  return panels.map(([px, py, w, hh, turn, pz = 0]) => [x + px, y + TOP + py, z + 0.15 + pz, w, hh, turn]);
}
export const chair = (S, x, y, z, turn, color) => S.put(model('chair', (m) => m.add(turned([[0, 0], [0.24, 0], [0.235, 0.018], [0.05, 0.04], [0.026, 0.07], [0.026, 0.36]], 20), 'steel', INK.steel, [0, 0, 0]).add(slab(0.46, 0.075, 0.44, 0.17, 0.03), 'cloth', 'C', [0, 0.39, 0]).add(curved(0.48, 0.34, 0.055, 0.12, 0.85), 'cloth', 'C', [0, 0.78, -0.27], { turn: [-0.1, 0, 0] }).add(bent([[-0.13, 0.36, -0.1], [-0.13, 0.38, -0.24], [-0.13, 0.66, -0.29]], 0.014, 7), 'steel', INK.steel).add(bent([[0.13, 0.36, -0.1], [0.13, 0.38, -0.24], [0.13, 0.66, -0.29]], 0.014, 7), 'steel', INK.steel)), x, y, z, { turn, paint: { C: color } });

// ---------- plants ----------
const POT = [[0, 0], [0.13, 0], [0.19, 0.25], [0.215, 0.25], [0.215, 0.3], [0.185, 0.3], [0.17, 0.26], [0, 0.26]], URN = [[0, 0], [0.1, 0], [0.19, 0.1], [0.2, 0.2], [0.15, 0.29], [0.165, 0.31], [0.13, 0.31], [0.12, 0.27], [0, 0.27]], TUB = [[0, 0], [0.17, 0], [0.195, 0.03], [0.195, 0.27], [0.18, 0.28], [0.17, 0.25], [0, 0.25]];
const PLANTS = [
  (m, r) => {   // a lemon tree in a clay pot
    m.add(turned(POT, 20), 'clay', INK.clay).add(bent([[0, 0.25, 0], [0.02, 0.5, 0.01], [-0.01, 0.8, 0]], 0.022, 6), 'wood', INK.chestnut);
    for (let i = 0; i < 8; i++) { const a = i * 2.4, q = i ? 0.17 : 0, s = 0.15 + r() * 0.05; m.add(pebble(0.17, 0.14, 0.17, 2, 9), 'leaf', GREENS[i % 3], [Math.cos(a) * q, 0.86 + (i % 4) * 0.085, Math.sin(a) * q], { scale: s / 0.17, turn: [r(), r(), 0] }); }
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; m.add(pebble(0.034, 0.045, 0.034, 2, 8), 'lacquer', INK.lemon, [Math.cos(a) * 0.29, 0.82 + (i % 3) * 0.12, Math.sin(a) * 0.29], { bare: true }); }
  },
  (m, r) => {   // an olive tree, thin and silvery
    m.add(turned(URN, 20), 'clay', INK.ivory).add(bent([[0, 0.25, 0], [0.05, 0.45, 0.02], [-0.02, 0.66, 0], [0.03, 0.86, 0.02]], 0.021, 9), 'wood', '#8b7a66');
    for (let b = 0; b < 7; b++) { const a = b * 2.4, tip = [Math.cos(a) * 0.24, 0.84 + b * 0.055, Math.sin(a) * 0.24]; m.add(bent([[0.015, 0.62 + b * 0.03, 0.01], [tip[0] * 0.6, tip[1] - 0.06, tip[2] * 0.6], tip], 0.007, 5), 'wood', '#8b7a66', [0, 0, 0], { bare: true }); for (let i = 0; i < 9; i++) { const t = 0.35 + i * 0.08; m.add(leaf(0.13, 0.042, 0.4), 'leaf', ['#8fa37c', '#a9b892', '#738a63'][i % 3], [tip[0] * t, 0.64 + b * 0.03 + (tip[1] - 0.62 - b * 0.03) * t, tip[2] * t], { turn: [0.5 + r() * 1.1, r() * 6.3, 0, 'YXZ'] }); } }
  },
  (m, r) => {   // tall stems with broad leaves
    m.add(turned(TUB, 20), 'lacquer', 'C');
    for (let i = 0; i < 8; i++) { const a = i * 2.4, far = 0.05 + i * 0.012, h = 0.95 - i * 0.07, p = [Math.sin(a) * far * 2, h, Math.cos(a) * far * 2]; m.add(bent([[0, 0.22, 0], [p[0] * 0.4, h * 0.65, p[2] * 0.4], p], 0.011, 5), 'leaf', GREENS[2], [0, 0, 0], { bare: true }).add(leaf(0.42, 0.2, 1.5), 'leaf', GREENS[(i + 1) % 4], p, { turn: [0.25 + r() * 0.3, a, 0, 'YXZ'] }); }
  },
  (m, r) => {   // a fern that falls all around
    m.add(turned(URN, 20), 'clay', 'C'); for (let i = 0; i < 22; i++) m.add(leaf(0.5 + (i % 3) * 0.1, 0.085, 2.1), 'leaf', GREENS[i % 4], [0, 0.26, 0], { turn: [0.1 + (i % 4) * 0.13, i * 2.4 + r() * 0.3, 0, 'YXZ'] });
  },
  (m, r) => {   // an agave: a crown of pointed leaves
    m.add(turned(POT, 20), 'clay', INK.sand); for (let i = 0; i < 19; i++) m.add(leaf(0.3 + i * 0.011, 0.11, -0.35), 'leaf', i % 2 ? '#7ea795' : '#5f8f80', [0, 0.25, 0], { turn: [1.15 - i * 0.055 + r() * 0.06, i * 2.4, 0, 'YXZ'] });
  },
];
export const plant = (S, x, y, z, v, size) => S.put(model('plant/' + v % 5, (m) => PLANTS[v % 5](m, dice(v % 5 + 3))), x, y, z, { size, turn: v % 7, paint: { C: [INK.petrol, INK.brick, INK.ivory, INK.saffron][(v >>> 3) % 4] } });

// ---------- the rest of the room ----------
export function shelf(S, x, y, z, seed) {   // an arched bookcase
  const k = seed % 5, w = 1.06, h = 1.72, d = 0.28; S.put(model('shelf/' + k, (m) => {
    const r = dice(k + 11), cover = [INK.brick, INK.petrol, INK.saffron, INK.night, INK.olive, INK.ivory, INK.rose, INK.air]; m.add(archFrame(w, h, 0.045, d), 'wood', INK.ash, [0, h / 2, -d / 2]).add(archPane(w - 0.02, h - 0.02), 'wood', INK.chestnut, [0, h / 2, -d / 2 + 0.012]);
    [0.045, 0.43, 0.815, 1.2].forEach((b, row) => {
      if (row) m.add(slab(w - 0.07, 0.03, d - 0.02, 0.006, 0), 'wood', INK.ash, [0, b - 0.015, 0]); let at = -w / 2 + 0.07; const end = w / 2 - 0.07, odd = at + 0.2 + r() * 0.45; let used = false;
      while (at < end - 0.05) {
        if (!used && at > odd) { used = true; const c = at + 0.085; if (c > end - 0.07) break; [() => m.add(turned([[0, 0], [0.035, 0], [0.07, 0.07], [0.03, 0.14], [0.04, 0.17], [0, 0.17]], 14), 'clay', cover[(row * 3 + k) % 8], [c, b, 0.02]), () => m.add(pebble(0.06, 0.06, 0.06, 2, 11), 'lacquer', INK.saffron, [c, b + 0.06, 0.02]), () => { for (let i = 0; i < 3; i++) m.add(slab(0.15, 0.032, 0.19, 0.006, 0), 'cloth', cover[(i * 2 + k) % 8], [c, b + 0.016 + i * 0.033, 0.01], { turn: [0, i * 0.12 - 0.1, 0], bare: true }); }][(row + k) % 3](); at += 0.19; continue; }
        const t = 0.03 + r() * 0.03, tall = (row === 3 ? 0.17 : 0.2) + r() * 0.1, tip = r() < 0.1 ? 0.16 : 0; m.add(slab(t, tall, 0.18, 0.006, 0), 'cloth', cover[Math.floor(r() * 8)], [at + t / 2 + tip * 0.1, b + tall / 2, 0.015], { turn: [0, 0, -tip], bare: true }); at += t + 0.005 + tip * 0.25;
      }
    });
  }), x, y, z);
}
export function sofa(S, x, y, z, turn, wide, color) {   // two seats when it is wide, one otherwise: a low plinth, plump cushions, a back that embraces
  const w = wide ? 1.38 : 0.84; S.put(model('sofa/' + wide, (m) => {
    m.add(slab(w - 0.12, 0.08, 0.56, 0.12, 0), 'wood', INK.chestnut, [0, 0.06, 0]).add(slab(w, 0.2, 0.72, 0.2, 0.05), 'cloth', 'C', [0, 0.2, 0]); const a = w / 2 - 0.09;
    m.add(bent([[-a, 0.4, 0.24], [-a, 0.44, -0.08], [-a + 0.1, 0.5, -0.27], [0, 0.52, -0.3], [a - 0.1, 0.5, -0.27], [a, 0.44, -0.08], [a, 0.4, 0.24]], 0.105, 20), 'cloth', 'C'); for (const s of [-1, 1]) m.add(pebble(0.105, 0.105, 0.06, 2, 12), 'cloth', 'C', [s * a, 0.4, 0.24]);
    for (const q of wide ? [-0.28, 0.28] : [0]) m.add(slab(0.54, 0.13, 0.5, 0.14, 0.05), 'cloth', 'D', [q, 0.345, 0.07]); m.add(pebble(0.16, 0.15, 0.06, 3.2, 14), 'cloth', INK.ivory, [-w / 2 + 0.33, 0.53, -0.1], { turn: [-0.35, 0.2, 0.3] }); if (wide) m.add(pebble(0.085, 0.085, 0.2, 2.6, 12), 'cloth', INK.brick, [0.34, 0.49, -0.1], { turn: [0, PI / 2, 0] });
  }), x, y, z, { turn, paint: { C: color, D: '#' + new THREE.Color(color).lerp(new THREE.Color(INK.snow), 0.16).getHexString() } });
}
export const rug = (S, x, y, z, w, d, color) => S.put(model(`rug/${w}/${d}`, (m) => m.add(sheet(w, d), 'weave', 'C', [0, 0, 0], { turn: [-PI / 2, 0, 0], bare: true })), x, y, z, { paint: { C: color } });
export const lowTables = (S, x, y, z) => S.put(model('lowTables', (m) => {
  m.add(turned([[0, 0], [0.16, 0], [0.13, 0.05], [0.05, 0.15], [0.05, 0.25], [0.13, 0.33], [0.3, 0.35], [0.31, 0.37], [0.3, 0.385], [0, 0.385]], 24), 'wood', INK.chestnut, [0.02, 0, -0.14]).add(turned([[0, 0], [0.13, 0], [0.1, 0.05], [0.04, 0.12], [0.1, 0.24], [0.21, 0.255], [0.215, 0.27], [0.2, 0.285], [0, 0.285]], 22), 'lacquer', INK.petrol, [-0.06, 0, 0.3]);
  m.add(slab(0.2, 0.026, 0.15, 0.006, 0), 'cloth', INK.saffron, [-0.05, 0.4, -0.16], { turn: [0, 0.5, 0] }).add(slab(0.18, 0.022, 0.14, 0.006, 0), 'cloth', INK.night, [-0.05, 0.424, -0.16], { turn: [0, 0.2, 0], fine: true }); m.add(turned([[0, 0], [0.03, 0], [0.05, 0.05], [0.02, 0.12], [0.026, 0.14]], 12), 'clay', INK.ivory, [0.16, 0.385, -0.1]); for (let i = 0; i < 4; i++) m.add(leaf(0.19, 0.045, 0.7), 'leaf', GREENS[i], [0.16, 0.5, -0.1], { turn: [0.25, i * 1.6, 0, 'YXZ'] });
}), x, y, z);
export const meetingTable = (S, x, y, z, color) => S.put(model('meetingTable', (m) => {
  m.add(slab(1.0, 0.045, 0.78, 0.38, 0.016), 'wood', INK.ash, [0, 0.67, 0]).add(turned([[0.25, 0], [0.25, 0.015], [0.1, 0.08], [0.065, 0.3], [0.1, 0.56], [0.22, 0.65]], 22), 'lacquer', INK.ivory);
  m.add(slab(0.3, 0.008, 0.2, 0.006, 0), 'cloth', INK.snow, [-0.2, 0.698, 0.08], { turn: [0, 0.3, 0] }).add(slab(0.22, 0.014, 0.16, 0.014, 0.004), 'lacquer', INK.night, [0.2, 0.7, -0.08], { turn: [0, -0.4, 0] }).add(turned([[0, 0], [0.05, 0], [0.12, 0.045], [0.11, 0.05], [0, 0.02]], 16), 'clay', INK.petrol, [0.05, 0.692, 0.18]); for (let i = 0; i < 4; i++) m.add(pebble(0.033, 0.033, 0.042, 2, 8), 'lacquer', i % 2 ? INK.lemon : '#e8873a', [0.05 + Math.cos(i * 1.6) * 0.045, 0.745, 0.18 + Math.sin(i * 1.6) * 0.045], { bare: true });
  for (const a of [0.9, 2.5, 3.9, 5.6]) m.add(turned([[0, 0], [0.13, 0], [0.12, 0.03], [0.045, 0.16], [0.045, 0.26], [0.15, 0.37]], 16), 'wood', INK.chestnut, [Math.sin(a) * 0.74, 0, Math.cos(a) * 0.62]).add(pebble(0.185, 0.055, 0.185, 2.6, 16), 'cloth', 'C', [Math.sin(a) * 0.74, 0.41, Math.cos(a) * 0.62]);
}), x, y, z, { paint: { C: color } });
export const globes = (S, x, y, z) => S.put(model('globes', (m) => { m.add(turned([[0, 0], [0.16, 0], [0.155, 0.035], [0, 0.045]], 18), 'lacquer', INK.ivory).add(bent([[0, 0.03, 0], [0, 1.5, 0]], 0.013), 'steel', INK.saffron); [[0, 1.58, 0.11], [0.13, 1.24, 0.08], [-0.12, 0.98, 0.065]].forEach(([dx, h, r]) => { if (dx) m.add(bent([[0, h - 0.14, 0], [dx * 0.8, h - 0.13, 0], [dx, h - r, 0]], 0.009, 6), 'steel', INK.saffron); m.add(pebble(1, 1, 1, 2, 16), 'glow', '#ffe7bd', [dx, h, 0], { scale: r }); }); }), x, y, z);
export const hanging = (S, x, ceiling, z, color) => S.put(model('hanging', (m) => m.add(bent([[0, 0, 0], [0, -0.36, 0]], 0.006), 'cloth', INK.night, [0, 0, 0], { bare: true }).add(turned([[0.03, -0.35], [0.05, -0.37], [0.075, -0.43], [0.21, -0.47], [0.215, -0.485], [0.07, -0.455]], 22), 'lacquer', 'C', [0, 0, 0], { bare: true }).add(pebble(0.085, 0.085, 0.085, 2, 14), 'glow', '#ffe7bd', [0, -0.525, 0])), x, ceiling, z, { paint: { C: color } });
export const pouf = (S, x, y, z, color) => S.put(model('pouf', (m) => { m.add(pebble(0.34, 0.19, 0.34, 2.9, 22), 'cloth', 'C', [0, 0.19, 0]); for (let i = 0; i < 6; i++) m.add(bent([0.25, 0.9, 1.45, 1.9].map((t) => { const a = i * PI / 3, q = reach(Math.sin(t), Math.cos(t), 0, 0.34, 0.19, 0.34, 2.9), e = Math.max(Math.abs(Math.cos(a)), 0.01), f = Math.max(Math.abs(Math.sin(a)), 0.01), k = reach(Math.sin(t) * e, Math.cos(t), Math.sin(t) * f, 0.34, 0.19, 0.34, 2.9) || q; return [Math.sin(t) * Math.cos(a) * k, 0.19 + Math.cos(t) * k, Math.sin(t) * Math.sin(a) * k]; }), 0.008, 8), 'cloth', INK.ivory, [0, 0, 0], { bare: true }); m.add(pebble(0.04, 0.014, 0.04, 2, 10), 'cloth', INK.ivory, [0, 0.378, 0], { bare: true }); }), x, y, z, { paint: { C: color }, turn: x });
export const trolley = (S, x, y, z) => S.put(model('trolley', (m) => {   // the coffee trolley
  for (const s of [-1, 1]) m.add(bent([[s * 0.2, 0.06, -0.13], [s * 0.2, 0.8, -0.13], [s * 0.2, 0.9, -0.05], [s * 0.2, 0.9, 0.05], [s * 0.2, 0.8, 0.13], [s * 0.2, 0.06, 0.13]], 0.012, 14), 'steel', INK.saffron); for (const a of [-1, 1]) for (const b of [-1, 1]) m.add(pebble(0.014, 0.034, 0.034, 2, 9), 'lacquer', INK.night, [a * 0.2, 0.034, b * 0.13], { bare: true });
  for (const h of [0.2, 0.68]) m.add(slab(0.42, 0.025, 0.3, 0.05, 0.008), 'wood', INK.chestnut, [0, h, 0]); m.add(slab(0.2, 0.2, 0.18, 0.05, 0.03), 'lacquer', INK.brick, [-0.07, 0.8, -0.01]).add(slab(0.1, 0.03, 0.06, 0.02, 0.008), 'steel', INK.pearl, [-0.07, 0.84, 0.1]); for (let i = 0; i < 3; i++) m.add(turned([[0, 0], [0.022, 0], [0.03, 0.045], [0.025, 0.045], [0, 0.03]], 10), 'clay', INK.snow, [0.11, 0.693 + i * 0.03, 0.04], { bare: true });
  for (const [dx, c] of [[-0.12, INK.olive], [-0.03, INK.air], [0.06, INK.olive]]) m.add(turned([[0, 0], [0.033, 0], [0.035, 0.13], [0.012, 0.18], [0.012, 0.24], [0, 0.24]], 10), 'lacquer', c, [dx, 0.213, 0]); m.add(turned([[0, 0], [0.05, 0], [0.06, 0.07], [0, 0.07]], 12), 'wood', INK.sand, [0.14, 0.213, 0.02]);
}), x, y, z);
export const kitchen = (S, x, y, z) => S.put(model('kitchen', (m) => {   // against the back wall: tiles, a counter with round ends, the moka on the stove
  m.add(slab(1.9, 0.74, 0.44, 0.16, 0.01), 'lacquer', INK.petrol, [0, 0.45, 0]).add(slab(1.8, 0.08, 0.36, 0.1, 0), 'lacquer', INK.night, [0, 0.04, -0.01], { bare: true }).add(slab(2, 0.045, 0.52, 0.2, 0.014), 'lacquer', INK.ivory, [0, 0.845, 0]);
  for (let i = 0; i < 4; i++) m.add(slab(0.38, 0.012, 0.6, 0.06, 0.005), 'lacquer', INK.lagoon, [-0.6 + i * 0.4, 0.46, 0.222], { turn: up, bare: true }).add(pebble(0.018, 0.018, 0.018, 2, 8), 'steel', INK.saffron, [-0.6 + i * 0.4 + (i % 2 ? -0.13 : 0.13), 0.62, 0.24], { fine: true });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 12; c++) m.add(slab(0.146, 0.01, 0.136, 0.012, 0), 'lacquer', (r + c) % 3 ? INK.snow : ['#2f63a8', INK.lagoon, INK.saffron][(r * 2 + c) % 3], [-0.836 + c * 0.152, 0.95 + r * 0.142, -0.262], { turn: up, bare: true });
  m.add(slab(0.4, 0.34, 0.3, 0.07, 0.04), 'lacquer', INK.brick, [-0.66, 1.04, -0.04]).add(slab(0.34, 0.05, 0.1, 0.03, 0.01), 'steel', INK.pearl, [-0.66, 1.08, 0.14]).add(slab(0.34, 0.02, 0.14, 0.03, 0.005), 'steel', INK.steel, [-0.66, 0.88, 0.14]); for (const s of [-1, 1]) m.add(turned([[0, 0], [0.02, 0], [0.03, 0.05], [0, 0.05]], 10), 'clay', INK.snow, [-0.66 + s * 0.08, 0.89, 0.15], { bare: true });
  m.add(slab(0.44, 0.012, 0.34, 0.05, 0.004), 'lacquer', INK.night, [0.02, 0.873, 0]); m.add(turned([[0, 0], [0.065, 0], [0.05, 0.085], [0.052, 0.095], [0.074, 0.18], [0.016, 0.2], [0, 0.2]], 8), 'steel', INK.pearl, [-0.07, 0.88, -0.03]).add(bent([[-0.005, 1.05, -0.03], [0.055, 1.04, -0.03], [0.04, 0.96, -0.03]], 0.01, 6), 'lacquer', INK.night).add(pebble(0.014, 0.018, 0.014, 2, 7), 'lacquer', INK.night, [-0.07, 1.095, -0.03]);
  m.add(turned([[0, 0], [0.07, 0], [0.17, 0.07], [0.158, 0.075], [0, 0.03]], 18), 'clay', INK.snow, [0.66, 0.868, 0.02]); for (let i = 0; i < 6; i++) m.add(pebble(0.044, 0.044, 0.056, 2, 9), 'lacquer', i % 3 ? INK.lemon : INK.olive, [0.66 + Math.cos(i * 1.26) * 0.065 * (i ? 1 : 0), 0.945 + (i ? 0 : 0.045), 0.02 + Math.sin(i * 1.26) * 0.065 * (i ? 1 : 0)], { turn: [0, i, 0], bare: true }); m.add(bent([[0.38, 0.86, -0.17], [0.38, 1.12, -0.17], [0.38, 1.18, -0.1], [0.38, 1.12, -0.04]], 0.013, 9), 'steel', INK.steel);
}), x, y, z);

// ---------- on the back wall; the last number is where its surface is ----------
export const skirting = (S, x, y, wall, w) => S.put(model('skirting/' + w, (m) => m.add(slab(w, 0.1, 0.03, 0.008, 0), 'wood', INK.ivory, [0, 0.05, 0.015], { bare: true })), x, y, wall);
export const windowAt = (S, x, y, wall, color) => S.put(model('window', (m) => {   // an arched window with its shutters open
  const w = 0.76, h = 1.16; m.add(archPane(w, h), 'sky', '#ffffff', [0, 0, 0.012]).add(archFrame(w + 0.07, h + 0.07, 0.07, 0.045), 'wood', INK.snow, [0, 0, 0.004], { bare: true }).add(slab(0.032, h - 0.05, 0.03, 0.004, 0), 'wood', INK.snow, [0, 0, 0.022], { bare: true }).add(slab(w, 0.032, 0.03, 0.004, 0), 'wood', INK.snow, [0, h / 2 - w / 2, 0.022], { bare: true }).add(slab(w + 0.2, 0.045, 0.15, 0.03, 0.01), 'clay', INK.ivory, [0, -h / 2 - 0.045, 0.075]);
  for (const s of [-1, 1]) { const c = s * (w / 2 + 0.14), hh = h - w / 2 + 0.02; m.add(slab(0.2, hh, 0.028, 0.012, 0.004), 'wood', 'C', [c, -h / 2 + hh / 2, 0.022], { bare: true }); for (let i = 0; i < 9; i++) m.add(slab(0.15, 0.03, 0.014, 0.004, 0), 'wood', 'D', [c, -h / 2 + 0.085 + i * (hh - 0.16) / 8, 0.039], { turn: [-0.5, 0, 0], fine: true }); }
}), x, y, wall, { paint: { C: color, D: dark(color, 0.78) } });
export const pictureAt = (S, x, y, wall, k, size = 1) => S.put(model('picture/' + k % 4, (m) => m.add(slab(0.5, 0.03, 0.66, 0.012, 0.004), 'wood', [INK.night, INK.chestnut, INK.ivory, INK.ash][k % 4], [0, 0, 0.015], { turn: up, bare: true }).add(sheet(0.45, 0.6), 'art' + k % 4, INK.snow, [0, 0, 0.032], { bare: true })), x, y, wall, { size });
export const pinboardAt = (S, x, y, wall, seed) => S.put(model('pinboard/' + seed % 4, (m) => {   // cork, notes held by pins, a thread that joins them
  const r = dice(seed % 4 + 21), pins = []; m.add(slab(1.06, 0.026, 0.7, 0.07, 0.008), 'wood', INK.chestnut, [0, 0, 0.013], { turn: up, bare: true }).add(slab(0.98, 0.012, 0.62, 0.05, 0), 'clay', '#d3a873', [0, 0, 0.026], { turn: up, bare: true });
  for (let i = 0; i < 7; i++) { const px = -0.37 + (i % 4) * 0.245 + (i > 3 ? 0.11 : 0), py = i > 3 ? -0.15 : 0.13, t = (r() - 0.5) * 0.3; m.add(slab(0.13 + r() * 0.05, 0.004, 0.15 + r() * 0.05, 0.004, 0), 'cloth', [INK.snow, INK.lemon, INK.air, INK.rose, INK.snow][Math.floor(r() * 5)], [px, py, 0.035], { turn: [PI / 2, 0, 0], bare: true }).add(slab(0.09, 0.003, 0.012, 0.002, 0), 'cloth', INK.slate, [px, py, 0.039], { turn: [PI / 2, t, 0], fine: true }).add(pebble(0.013, 0.013, 0.013, 2, 7), 'lacquer', [INK.brick, INK.petrol, INK.saffron][i % 3], [px, py + 0.065, 0.046], { bare: true }); pins.push([px, py + 0.065, 0.05]); }
  m.add(bent([pins[0], [(pins[0][0] + pins[5][0]) / 2, 0.02, 0.05], pins[5], pins[2]], 0.004, 12), 'cloth', INK.brick, [0, 0, 0], { fine: true });
}), x, y, wall);
