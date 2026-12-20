// The company as a real 3D building (overview). Loaded only when the owner picks the 3D view.
// Uses three.js (MIT, bundled in ./three). No network, no build step.
import * as THREE from './three/three.module.min.js';
import { OrbitControls } from './three/OrbitControls.min.js';

const RW = 4.4, RD = 5, FH = 3.1, SLAB = 0.2;   // room width, depth, floor height, slab thickness
const SKIN = ['#f1c9a5', '#e0a97d', '#c68642', '#8d5524', '#ffdbac', '#a86b45'];
const HAIR = ['#2b1d12', '#5a3a1e', '#a0522d', '#d6b25e', '#1c1c1c', '#7a7a7a', '#b5442c'];
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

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
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set(width, width * ratio, 1); return s;
};
const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);

export function createOffice3D(host, handlers) {
  const dark = (() => { const m = getComputedStyle(document.documentElement).getPropertyValue('--surface').trim(); const c = new THREE.Color(m || '#ffffff'); return (c.r + c.g + c.b) / 3 < 0.4; })();
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });   // throws without WebGL: the caller falls back to 2D
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;outline:none;touch-action:none';
  const tip = document.createElement('div'); tip.className = 'o3-tip'; tip.hidden = true; host.appendChild(tip);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 300);
  scene.add(new THREE.HemisphereLight(0xffffff, dark ? 0x334155 : 0x9aa7b8, dark ? 0.9 : 1.05));
  const sun = new THREE.DirectionalLight(0xffffff, dark ? 1.4 : 2.1);
  sun.position.set(-10, 18, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  // wheel zooms only with ctrl/cmd (or a trackpad pinch): a plain scroll keeps scrolling the page
  renderer.domElement.addEventListener('wheel', (ev) => { if (!ev.ctrlKey && !ev.metaKey) ev.stopImmediatePropagation(); }, { capture: true, passive: true });
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = false;
  controls.minPolarAngle = 0.2; controls.maxPolarAngle = Math.PI / 2 - 0.02; controls.rotateSpeed = 0.7;

  let group = null, hits = [], anim = [], sig = '', view = { cx: 0, cy: 3, cz: 0, dist: 20 };
  let hover = null, raf = 0, disposed = false, down = null;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();

  function freeGroup(g) {
    g.traverse((o) => { if (o.geometry) o.geometry.dispose(); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) { if (m.map) m.map.dispose(); m.dispose(); } });
    scene.remove(g);
  }

  function resetView(animate = true) {
    const az = -0.5, pol = 1.2;   // a three-quarter view from the front-left, slightly above
    camera.position.set(view.cx + view.dist * Math.sin(pol) * Math.sin(az), view.cy + view.dist * Math.cos(pol) * 0.9, view.cz + view.dist * Math.sin(pol) * Math.cos(az));
    controls.target.set(view.cx, view.cy, view.cz); controls.update();
  }

  function build(d, first) {
    if (group) freeGroup(group);
    group = new THREE.Group(); hits = []; anim = []; hover = null;
    const accent = new THREE.Color(d.roof || d.accent || '#6366f1');
    const offices = d.offices || [];
    const COLS = Math.min(3, Math.max(1, offices.length)), rows = Math.max(1, Math.ceil(offices.length / COLS)), W = COLS * RW;
    const concrete = dark ? 0x2b3140 : 0xe8ecf2, frame = dark ? 0x64748b : 0xc4ccd8;
    const mats = {
      slab: new THREE.MeshStandardMaterial({ color: concrete, roughness: 0.85 }),
      frame: new THREE.MeshStandardMaterial({ color: frame, roughness: 0.4, metalness: 0.7 }),
      glass: new THREE.MeshPhysicalMaterial({ color: dark ? 0x7aa7d8 : 0xb9dcff, transparent: true, opacity: dark ? 0.16 : 0.2, roughness: 0.05, metalness: 0.1, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }),
      glassSide: new THREE.MeshBasicMaterial({ color: dark ? 0x5b86b8 : 0x9cc5ee, transparent: true, opacity: dark ? 0.16 : 0.18, depthWrite: false, side: THREE.DoubleSide }),
      back: new THREE.MeshStandardMaterial({ color: dark ? 0x141a28 : 0xdde3ee, roughness: 0.9 }),
      wood: new THREE.MeshStandardMaterial({ color: 0x9a7b5a, roughness: 0.7 }),
    };
    const box = (w, h, dd, m, x, y, z, shadow = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; group.add(o); return o; };
    const baseY = (floor) => floor * FH;   // floor 0 = ground

    // ground: soft shadow catcher and a faint disc
    const gc = document.createElement('canvas'); gc.width = gc.height = 256; { const x = gc.getContext('2d'), gr = x.createRadialGradient(128, 128, 10, 128, 128, 128), c = accent.clone(); gr.addColorStop(0, `rgba(${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0},.22)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); }
    const gt = new THREE.CanvasTexture(gc); gt.colorSpace = THREE.SRGBColorSpace;
    const halo = new THREE.Mesh(new THREE.PlaneGeometry((W + 10) * 2.2, (W + 10) * 2.2), new THREE.MeshBasicMaterial({ map: gt, transparent: true, depthWrite: false }));
    halo.rotation.x = -Math.PI / 2; halo.position.y = -0.03; group.add(halo);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(W * 4, W * 4), new THREE.ShadowMaterial({ opacity: dark ? 0.5 : 0.2 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.01; ground.receiveShadow = true; group.add(ground);

    function floorShell(floor, label) {
      const y = baseY(floor);
      box(W + 0.3, SLAB, RD + 0.3, mats.slab, 0, y + SLAB / 2, 0);   // the slab under this floor
      box(W, FH - SLAB, 0.06, mats.back, 0, y + SLAB + (FH - SLAB) / 2, -RD / 2);   // back wall
      for (const sx of [-1, 1]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(RD, FH - SLAB), mats.glassSide); g.rotation.y = Math.PI / 2; g.position.set(sx * W / 2, y + SLAB + (FH - SLAB) / 2, 0); group.add(g); }
      const fg = new THREE.Mesh(new THREE.PlaneGeometry(W, FH - SLAB), mats.glass); fg.position.set(0, y + SLAB + (FH - SLAB) / 2, RD / 2); fg.renderOrder = 5; group.add(fg);   // front glass, drawn last
      for (let i = 0; i <= COLS; i++) box(0.09, FH - SLAB, 0.09, mats.frame, -W / 2 + i * RW, y + SLAB + (FH - SLAB) / 2, RD / 2);   // mullions
      box(W + 0.12, 0.1, 0.12, mats.frame, 0, y + FH, RD / 2);   // front beam
      return y + SLAB;
    }

    function person(emp, x, y, z, colr, lit) {
      const h = hash(emp.name || 'x'), body = mix(colr, '#ffffff', 0.25), sk = SKIN[h % SKIN.length], hr = HAIR[(h >> 4) % HAIR.length];
      const dim = lit ? 1 : 0.55;
      const g = new THREE.Group(); g.position.set(x, y, z);
      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.3, 4, 10), new THREE.MeshStandardMaterial({ color: body.clone().multiplyScalar(dim), roughness: 0.7 })); torso.position.y = 0.75; torso.castShadow = true;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 20, 16), new THREE.MeshStandardMaterial({ color: new THREE.Color(sk).multiplyScalar(dim), roughness: 0.6 })); head.position.y = 1.13; head.castShadow = true;
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: new THREE.Color(hr).multiplyScalar(dim), roughness: 0.8 })); hair.position.y = 1.15; hair.rotation.x = -0.25;
      g.add(torso, head, hair); group.add(g);
      if (emp.working) anim.push((t) => { head.position.y = 1.13 + Math.sin(t * 4 + h) * 0.012; hair.position.y = head.position.y + 0.02; });
    }

    function desks(team, cx, y, colr, lit) {
      const n = Math.min(team.length, 6), perRow = n > 3 ? 3 : n, two = n > 3;
      team.slice(0, 6).forEach((emp, i) => {
        const row = two ? (i < 3 ? 0 : 1) : 0, inRow = two ? (row === 0 ? Math.min(3, n) : n - 3) : n, idx = two ? (row === 0 ? i : i - 3) : i;
        const x = cx + (idx - (inRow - 1) / 2) * 1.25, z = two ? (row === 0 ? -1.3 : 0.35) : -0.5;
        box(0.95, 0.06, 0.5, mats.wood, x, y + 0.62, z);
        box(0.05, 0.6, 0.42, mats.wood, x - 0.42, y + 0.3, z); box(0.05, 0.6, 0.42, mats.wood, x + 0.42, y + 0.3, z);
        const screenCol = emp.working ? 0x38bdf8 : emp.pending ? 0x93c5fd : 0x334155;
        const sm = new THREE.MeshStandardMaterial({ color: 0x0b1220, emissive: screenCol, emissiveIntensity: emp.working ? 1.4 : emp.pending ? 0.9 : lit ? 0.12 : 0.02, roughness: 0.3 });
        const mon = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.03), sm); mon.position.set(x, y + 0.84, z + 0.1); mon.castShadow = true; group.add(mon);
        if (emp.working) anim.push((t) => { sm.emissiveIntensity = 1.1 + Math.sin(t * 3 + x) * 0.4; });
        person(emp, x, y, z - 0.45, colr, lit);
      });
    }

    function roomHit(id, cx, cy, cz, w, h, dd, info) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      m.position.set(cx, cy, cz); m.userData = { ...info, id };
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0xffffff })); edges.visible = false; m.add(edges); m.userData.edges = edges;
      group.add(m); hits.push(m); return m;
    }

    // ground floor: lobby with the door to create a new office
    const gy = floorShell(0);
    box(2.2, 2.3, 0.06, new THREE.MeshPhysicalMaterial({ color: accent, transparent: true, opacity: 0.55, roughness: 0.1, depthWrite: false }), 0, gy + 1.15, RD / 2 - 0.3);
    box(2.4, 0.1, 0.12, mats.frame, 0, gy + 2.35, RD / 2 - 0.3);
    const doorLbl = sprite(labelTexture([d.labels.newOffice], { bg: 'rgba(15,23,42,.8)', w: 512, h: 128 }), 2.6, 0.25); doorLbl.position.set(0, gy + 2.85, RD / 2 + 0.2); group.add(doorLbl);
    for (const sx of [-1, 1]) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.4, 14), new THREE.MeshStandardMaterial({ color: 0x8b5e3c })); pot.position.set(sx * 2.1, gy + 0.2, RD / 2 - 0.5); const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), new THREE.MeshStandardMaterial({ color: 0x2f9e5a, roughness: 0.8 })); leaf.position.set(sx * 2.1, gy + 0.75, RD / 2 - 0.5); leaf.castShadow = true; group.add(pot, leaf); }
    roomHit('', 0, gy + 1.15, RD / 2 - 0.3, 2.4, 2.3, 0.8, { type: 'new' });

    // office floors: row 0 at the top (just under the penthouse)
    offices.forEach((o, i) => {
      const row = Math.floor(i / COLS), col = i % COLS, floor = rows - row;
      if (col === 0) floorShell(floor);
      const y = baseY(floor) + SLAB, cx = -W / 2 + RW * (col + 0.5), colr = new THREE.Color(o.color || '#6366f1'), lit = !!o.open;
      const plate = new THREE.Mesh(new THREE.BoxGeometry(RW - 0.14, 0.05, RD - 0.12), new THREE.MeshStandardMaterial({ color: mix(colr, dark ? '#0f172a' : '#ffffff', lit ? 0.55 : 0.8), emissive: colr, emissiveIntensity: lit ? 0.22 : 0.0, roughness: 0.6 }));
      plate.position.set(cx, y + 0.025, 0); plate.receiveShadow = true; group.add(plate);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(RW - 0.14, FH - SLAB - 0.15, 0.05), new THREE.MeshStandardMaterial({ color: mix(colr, dark ? '#0b1020' : '#ffffff', lit ? 0.62 : 0.84), emissive: colr, emissiveIntensity: lit ? 0.35 : 0.02, roughness: 0.8 }));
      wall.position.set(cx, y + (FH - SLAB) / 2, -RD / 2 + 0.06); group.add(wall);
      if (o.dept) { const strip = new THREE.Mesh(new THREE.BoxGeometry(RW - 0.14, 0.07, 0.3), new THREE.MeshBasicMaterial({ color: o.deptColor || '#6366f1' })); strip.position.set(cx, y + 0.07, RD / 2 - 0.2); group.add(strip); }
      if (col > 0) box(0.05, FH - SLAB, RD, mats.frame, cx - RW / 2, y + (FH - SLAB) / 2, 0, false).material = new THREE.MeshPhysicalMaterial({ color: frame, transparent: true, opacity: 0.35, depthWrite: false });
      desks(o.team || [], cx, y, colr, lit);
      const lbl = sprite(labelTexture([o.name, `${o.employees} ${d.labels.employees}${o.working ? ' · ' + o.working + ' ' + d.labels.working : ''}`], { bg: 'rgba(15,23,42,.82)', w: 512, h: 150 }), 2.6, 150 / 512);
      lbl.position.set(cx, y + FH - SLAB - 0.4, RD / 2 + 0.15); group.add(lbl);
      if (lit) { const glow = new THREE.Mesh(new THREE.PlaneGeometry(RW - 0.3, 0.14), new THREE.MeshBasicMaterial({ color: colr, transparent: true, opacity: 0.8 })); glow.position.set(cx, y + FH - SLAB - 0.1, RD / 2 - 0.05); group.add(glow); }
      roomHit(o.id, cx, y + (FH - SLAB) / 2, 0, RW - 0.1, FH - SLAB, RD - 0.1, { type: 'office', name: o.name, line: `${o.employees} ${d.labels.employees} · ${o.open ? d.labels.open : d.labels.closed}${o.working ? ' · ' + o.working + ' ' + d.labels.working : ''}` });
    });
    // empty places of the last floor
    for (let i = offices.length; i < rows * COLS; i++) {
      const col = i % COLS, y = baseY(rows - Math.floor(i / COLS)) + SLAB, cx = -W / 2 + RW * (col + 0.5);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(RW - 0.4, RD - 0.4), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.1, side: THREE.DoubleSide })); f.rotation.x = -Math.PI / 2; f.position.set(cx, y + 0.03, 0); group.add(f);
      const fl = sprite(labelTexture([d.labels.free], { bg: 'rgba(100,116,139,.55)', w: 512, h: 110 }), 2.2, 110 / 512); fl.position.set(cx, y + 1.4, RD / 2 - 0.5); group.add(fl);
      roomHit('', cx, y + (FH - SLAB) / 2, 0, RW - 0.1, FH - SLAB, RD - 0.1, { type: 'new', name: d.labels.newOffice, line: d.labels.free });
    }

    // penthouse: management
    const py = floorShell(rows + 1), pc = accent, pt = d.penthouse || { team: [], open: false };
    const pplate = new THREE.Mesh(new THREE.BoxGeometry(W - 0.2, 0.05, RD - 0.12), new THREE.MeshStandardMaterial({ color: mix(pc, dark ? '#0f172a' : '#ffffff', 0.6), emissive: pc, emissiveIntensity: pt.open ? 0.2 : 0 })); pplate.position.set(0, py + 0.025, 0); pplate.receiveShadow = true; group.add(pplate);
    desks((pt.team || []).slice(0, 6), 0, py, pc, !!pt.open);
    const pl = sprite(labelTexture([d.labels.management, `${(pt.team || []).length} ${d.labels.employees}`], { bg: 'rgba(15,23,42,.82)', w: 512, h: 150 }), 3.3, 150 / 512); pl.position.set(0, py + FH - SLAB - 0.4, RD / 2 + 0.15); group.add(pl);
    roomHit('', 0, py + (FH - SLAB) / 2, 0, W - 0.2, FH - SLAB, RD - 0.1, { type: 'management', name: d.labels.management, line: `${(pt.team || []).length} ${d.labels.employees}` });

    // roof, sign and antenna
    const top = baseY(rows + 2);
    const roof = box(W + 0.6, 0.34, RD + 0.6, new THREE.MeshStandardMaterial({ color: accent, roughness: 0.35, metalness: 0.2 }), 0, top + 0.17, 0);
    const signTex = labelTexture([d.name || 'Your company', d.labels.stats], { bg: 'rgba(12,18,34,1)', w: 1024, h: 256 });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(W * 0.86, 1.0, 0.16), [mats.frame, mats.frame, mats.frame, mats.frame, new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.9, color: accent.clone().multiplyScalar(0.55), transparent: false }), mats.frame]);
    sign.position.set(0, top + 0.34 + 0.55, RD / 2 - 0.2); sign.castShadow = true; group.add(sign);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.8, 8), mats.frame); mast.position.set(W / 2 - 0.6, top + 0.34 + 0.9, -RD / 2 + 0.8); group.add(mast);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), new THREE.MeshBasicMaterial({ color: 0xef4444 })); bulb.position.set(W / 2 - 0.6, top + 0.34 + 1.85, -RD / 2 + 0.8); group.add(bulb);
    anim.push((t) => { bulb.material.color.setRGB(0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.6)), 0.1, 0.1); });

    scene.add(group);
    sun.position.set(-W * 0.9, (rows + 2) * FH * 1.7, W * 1.2); sun.target.position.set(0, (rows + 2) * FH * 0.4, 0);
    const sc = sun.shadow.camera, ext = Math.max(W, (rows + 2) * FH) * 1.3; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 120; sc.updateProjectionMatrix();
    const old = view; view = { cx: 0, cy: (rows + 2) * FH * 0.46, cz: 0, dist: Math.max(W * 2.0, (rows + 2) * FH * 2.15) + 5 };
    controls.minDistance = view.dist * 0.45; controls.maxDistance = view.dist * 1.8;
    if (first) resetView();   // first drawing only: later redraws keep the angle the owner chose
    else if (Math.abs(old.cy - view.cy) > 0.01) controls.target.set(view.cx, view.cy, view.cz);
  }

  function size() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(size); ro.observe(host); size();

  function setHover(m, ev) {
    if (hover && hover !== m) { hover.userData.edges.visible = false; }
    hover = m;
    if (m) { m.userData.edges.visible = true; tip.hidden = false; tip.innerHTML = ''; const b = document.createElement('b'); b.textContent = m.userData.name || ''; const s = document.createElement('span'); s.textContent = m.userData.line || ''; tip.append(b, s); const r = host.getBoundingClientRect(); tip.style.left = Math.min(ev.clientX - r.left + 14, r.width - 190) + 'px'; tip.style.top = (ev.clientY - r.top + 14) + 'px'; }
    else tip.hidden = true;
    renderer.domElement.style.cursor = m ? 'pointer' : 'grab';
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
    const u = m.userData; if (u.type === 'office') handlers.enter(u.id); else if (u.type === 'management') handlers.management(); else if (u.type === 'new') handlers.newOffice();
  };
  const onLeave = () => { down = null; setHover(null); };
  const cv = renderer.domElement;
  cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointerleave', onLeave);
  cv.style.cursor = 'grab';

  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop(ms) {
    if (disposed) return; raf = requestAnimationFrame(loop);
    if (document.hidden || !host.offsetParent) return;   // hidden tab or another screen: nothing to draw
    const t = ms / 1000; controls.update(); if (!still) for (const f of anim) f(t);
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(loop);

  return {
    update(d) { const s = JSON.stringify(d); if (s === sig) return; build(d, !sig); sig = s; },
    resetView() { resetView(); },
    resize: size,
    dispose() { disposed = true; cancelAnimationFrame(raf); ro.disconnect(); if (group) freeGroup(group); controls.dispose(); renderer.dispose(); cv.remove(); tip.remove(); },
  };
}
