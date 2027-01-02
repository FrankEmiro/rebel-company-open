// The rain of the flat view (2D): three layers of drops, the far ones small and slow, the near ones long and fast, and a small splash on the street.
const KIND = { rain: [150, 1, 0.16], downpour: [320, 1.35, 0.22], thunder: [300, 1.35, 0.3] };   // how many drops, how fast, how much wind

export function createRain2D(box) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)'); box.prepend(cv);
  let kind = '', drops = [], hits = [], W = 0, H = 0, raf = 0, last = 0;
  const drop = (y) => { const z = Math.random(), k = z < 0.5 ? 0 : z < 0.85 ? 1 : 2; return { k, x: Math.random() * (W + 200) - 200, y: y === undefined ? -40 - Math.random() * 120 : y, v: [520, 800, 1150][k] * (0.9 + Math.random() * 0.2), l: [12, 20, 32][k] }; };
  function size() { const w = box.clientWidth, h = box.clientHeight, r = Math.min(devicePixelRatio || 1, 2); if (!w || (w === W && h === H)) return !!w; W = w; H = h; cv.width = w * r; cv.height = h * r; g.setTransform(r, 0, 0, r, 0, 0); g.lineCap = 'round'; drops = Array.from({ length: Math.round(KIND[kind][0] * Math.min(2, w * h / 5e5)) }, () => drop(Math.random() * h)); return true; }
  function frame(t) {
    raf = kind ? requestAnimationFrame(frame) : 0; if (!kind || document.hidden || t - last < 30 || !box.offsetParent || !size()) return;
    const dt = Math.min(0.05, (t - last) / 1000), [, sp, wind] = KIND[kind]; last = t; g.clearRect(0, 0, W, H);
    for (const k of [0, 1, 2]) {
      g.strokeStyle = `rgba(226,238,255,${[0.28, 0.42, 0.62][k]})`; g.lineWidth = [0.8, 1.1, 1.6][k]; g.beginPath();
      for (const d of drops) if (d.k === k) { d.y += d.v * sp * dt; d.x += d.v * sp * wind * dt; g.moveTo(d.x, d.y); g.lineTo(d.x - d.l * sp * wind, d.y - d.l * sp); if (d.y > H - 6 - (2 - k) * 9) { if (k) hits.push({ x: d.x, y: H - 5 - (2 - k) * 9, a: 0, k }); Object.assign(d, drop()); } }
      g.stroke();
    }
    hits = hits.filter((h) => (h.a += dt * 4) < 1); g.lineWidth = 1; for (const h of hits) { g.strokeStyle = `rgba(226,238,255,${(1 - h.a) * 0.55})`; g.beginPath(); g.ellipse(h.x, h.y, 2 + h.a * 5 * h.k, 0.8 + h.a * 1.6 * h.k, 0, 0, 7); g.stroke(); }
  }
  return { set(k) { k = calm.matches ? '' : k; if (k === kind) return; kind = k; W = 0; hits = []; if (k) { if (!raf) raf = requestAnimationFrame(frame); } else g.clearRect(0, 0, cv.width, cv.height); } };
}
