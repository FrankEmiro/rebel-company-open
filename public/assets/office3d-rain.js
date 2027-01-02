// The rain around the building: every drop falls through the scene with the wind, stops on the roof or on the ground it meets, and leaves a small ring there.
// Two drawings in all (the drops, the rings): the graphics card moves them by itself, the page only gives it the time.
import * as THREE from './three/three.module.min.js';

const KINDS = { rain: { n: 2200, speed: 15, len: 0.85, wind: [0.13, 0.05], a: 0.85 }, downpour: { n: 3600, speed: 19, len: 1.2, wind: [0.2, 0.07], a: 0.9 }, thunder: { n: 3600, speed: 19, len: 1.2, wind: [0.3, 0.09], a: 0.9 } };
const TIME = `float speed = uSpeed * (0.85 + 0.3 * fract(a.z * 7.31)), period = (uTop + 1.5) / speed + 0.4, ph = mod(uT + a.z * period * 5.0, period);`;
const DROP = `attribute vec4 a; uniform float uT, uTop, uSpeed, uLen, uPx; uniform vec2 uWind; varying vec2 vU; varying float vA;
void main() {
  ${TIME}
  float y = uTop - ph * speed, head = max(y, a.w), tail = max(y + uLen, a.w), Y = mix(head, tail, position.y);
  vec3 w = vec3(a.x + uWind.x * (uTop - Y), Y, a.y + uWind.y * (uTop - Y)), eye = cameraPosition - w; float d = length(eye), wide = 0.012, thin = uPx * d * 0.75;
  w += normalize(cross(vec3(-uWind.x, 1.0, -uWind.y), eye)) * position.x * max(wide, thin);
  vU = vec2(position.x, position.y); vA = clamp(wide / thin, 0.35, 1.0) * smoothstep(1.2, 4.5, d) * smoothstep(uTop, uTop - 2.5, Y) * step(0.001, tail - head);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const RING = `attribute vec4 a; attribute float s; uniform float uT, uTop, uSpeed, uPx; uniform vec2 uWind; varying vec2 vU; varying float vA;
void main() {
  ${TIME}
  float age = (ph - (uTop - a.w) / speed) / 0.34, on = step(0.0, age) * step(age, 1.0) * s; vec3 w = vec3(a.x + uWind.x * (uTop - a.w), a.w + 0.02, a.y + uWind.y * (uTop - a.w));
  float d = distance(cameraPosition, w), r = (0.05 + 0.17 * age) * on; w.xz += position.xy * 2.0 * r;
  vU = position.xy * 2.0; vA = on * (1.0 - age) * smoothstep(1.0, 3.0, d) * clamp(0.07 / (uPx * d * 1.6), 0.0, 1.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;

// roofAt(x, z): how high the thing you meet coming down is. R: { x, z, r, top } the space it rains in. pools: [x, z] where some drops fall on purpose, so the puddles ripple
export function createRain(kind, R, roofAt, pools) {
  const K = KINDS[kind], n = K.n, a = new Float32Array(n * 4), s = new Float32Array(n); let sd = 71; const rnd = () => (sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < n; i++) {
    let x, z; if (pools.length && i % 9 === 0) { const p = pools[(i / 9) % pools.length | 0]; x = p[0] + (rnd() - 0.5) * 1.1 - K.wind[0] * R.top; z = p[1] + (rnd() - 0.5) * 0.7 - K.wind[1] * R.top; }
    else { const an = rnd() * 6.2832, q = Math.sqrt(rnd()) * R.r; x = R.x + Math.cos(an) * q - K.wind[0] * R.top / 2; z = R.z + Math.sin(an) * q; }
    let y = R.top, flat = 1; while (y > 0) { const h = roofAt(x + K.wind[0] * (R.top - y), z + K.wind[1] * (R.top - y)); if (h >= y) { flat = h - y < 0.3 ? 1 : 0; break; } y -= 0.2; }   // against a wall there is no ring
    a.set([x, z, rnd(), Math.max(0, y)], i * 4); s[i] = flat;
  }
  const U = { uT: { value: 0 }, uTop: { value: R.top }, uSpeed: { value: K.speed }, uLen: { value: K.len }, uPx: { value: 0.001 }, uWind: { value: new THREE.Vector2(...K.wind) }, uCol: { value: new THREE.Color(0xdcebff) }, uA: { value: K.a } };
  const at = new THREE.InstancedBufferAttribute(a, 4), geo = (pos) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('a', at); g.instanceCount = n; return g; };
  const mat = (vertexShader, f) => new THREE.ShaderMaterial({ uniforms: U, vertexShader, fragmentShader: `uniform vec3 uCol; uniform float uA; varying vec2 vU; varying float vA; void main() { ${f} }`, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const g1 = geo([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), g2 = geo([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]); g2.setAttribute('s', new THREE.InstancedBufferAttribute(s, 1));
  const drops = new THREE.Mesh(g1, mat(DROP, 'float k = vA * (1.0 - vU.x * vU.x) * (1.0 - 0.85 * vU.y); gl_FragColor = vec4(uCol, k * uA);')), rings = new THREE.Mesh(g2, mat(RING, 'float q = length(vU), k = smoothstep(0.55, 0.85, q) * smoothstep(1.0, 0.88, q); gl_FragColor = vec4(uCol, k * vA * uA * 1.3);'));
  const group = new THREE.Group(); for (const m of [drops, rings]) { m.frustumCulled = false; m.userData.keep = true; group.add(m); } rings.renderOrder = 5; drops.renderOrder = 8;
  return { group, kind, tick(t) { U.uT.value = t % 3600; }, light(night) { U.uCol.value.set(night ? 0xa9bbe6 : 0xe4efff); }, px(v) { U.uPx.value = v; }, free() { group.removeFromParent(); g1.dispose(); g2.dispose(); drops.material.dispose(); rings.material.dispose(); } };
}

// The puddles: soft uneven shapes, one drawing for all
export function createPuddles(list) {
  const pos = [], idx = []; let n = 0;
  for (const [x, z, k, y] of list) { const M = 26, c = n; pos.push(x, y, z); n++; for (let i = 0; i < M; i++) { const an = i / M * 6.2832, r = k * (1 + 0.16 * Math.sin(an * 2 + x) + 0.1 * Math.sin(an * 3 + z * 2)); pos.push(x + Math.cos(an) * r, y, z + Math.sin(an) * r * 0.58); idx.push(c, c + 1 + (i + 1) % M, c + 1 + i); n++; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x8fa9c4, roughness: 0.08, metalness: 0.55, transparent: true, opacity: 0.72, depthWrite: false })); m.receiveShadow = true; m.renderOrder = 2; m.userData.keep = true; m.visible = false; return m;
}
