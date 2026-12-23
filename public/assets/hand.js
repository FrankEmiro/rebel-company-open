// Rebel Company: Vision with the hand. The camera sees the index finger, a light follows it on the screen.
// Optional and off by default. The images stay in this page: they go to a worker of this same page and nowhere else.
const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const RULES = {
  near: [.34, .42], far: .52,     // thumb and index: touching / apart, in hand sizes. "Touching" depends on how open that hand usually is
  area: [.22, .78, .16, .68],     // the part of the image that covers the whole screen: the arm moves little
  edge: .05, edgeMs: 380, again: 1100, palmMs: 750, lost: 500, slow: 100,
};
// "One euro" filter: still when the hand is still, quick when it moves
function smooth(min = 1.1, beta = 6) {
  let x, dx = 0, t0; const k = (fc, dt) => 1 / (1 + 1 / (2 * Math.PI * fc * dt));
  return { reset() { x = undefined; dx = 0; }, on(v, t) { if (x === undefined) { x = v; t0 = t; return v; } const dt = Math.max(.001, (t - t0) / 1000); t0 = t; dx += k(1, dt) * ((v - x) / dt - dx); x += k(min + beta * Math.abs(dx), dt) * (v - x); return x; } };
}
// p: 21 points {x,y} from 0 to 1. ratio: width/height of the image. Mirrored, as in front of a mirror
export function read(p, ratio) {
  const q = p.map((a) => ({ x: (1 - a.x) * ratio, y: a.y })), s = Math.max(d(q[0], q[9]), d(q[5], q[17]) * 1.1) || 1e-6;
  const up = (tip, mid) => d(q[tip], q[0]) > d(q[mid], q[0]) * 1.12, f = [up(8, 6), up(12, 10), up(16, 14), up(20, 18)], gap = d(q[4], q[8]) / s;
  return { index: f[0], palm: f.every(Boolean) && gap > .75 && d(q[4], q[17]) / s > .85, gap, fist: d(q[8], q[0]) < d(q[6], q[0]) * .92 && d(q[8], q[0]) < d(q[5], q[0]) * 1.08,   // in a pinch the index bends too, but its tip stays far from the palm
    x: 1 - p[8].x, y: p[8].y };
}
// Calibrating: the comfortable point of the person becomes the center of the screen. Near the border of the image the area shrinks, but stays centered
export function zone(x, y, R = RULES) { const [a, b, c, e] = R.area, m = (v, l) => { const h = Math.max(.12, Math.min(l / 2, v - .03, .97 - v)); return [v - h, v + h]; }; return [...m(x, b - a), ...m(y, e - c)]; }
export function calibrator(ms = 1100) {   // the index still for a second; if it moves, it starts again
  let t0 = 0, sx = 0, sy = 0, n = 0, x0, y0; return (p, ratio, t) => {
    const g = p && read(p, ratio); if (!g || !g.index || g.palm) { t0 = 0; return { k: 0 }; }
    if (!t0 || Math.hypot(g.x - x0, g.y - y0) > .045) { t0 = t; x0 = g.x; y0 = g.y; sx = sy = n = 0; } sx += g.x; sy += g.y; n++;
    const k = Math.min(1, (t - t0) / ms); return k === 1 ? { k, area: zone(sx / n, sy / n) } : { k };
  };
}
// From the points to what the person wants: { pos, closed, palm: 0..1, act: null | 'press' | 'back' | 'right' | 'left' }
export function gestures(rules = RULES) {
  const R = { ...rules }, fx = smooth(), fy = smooth(); let seen = -1e9, closed = false, ready = false, n = 0, palm = 0, palmDone = false, edge = 0, side = 0, last = -1e9, pos = null, past = [], held = null, px = 0, py = 0, calm = 0, open = 0, before = 0;
  const reset = () => { fx.reset(); fy.reset(); closed = ready = palmDone = false; n = palm = edge = side = 0; pos = held = null; past = []; open = before = 0; };
  return { reset, area(a) { R.area = a; reset(); }, step(p, ratio, t) {
    const none = { closed: false, palm: 0, act: null, pinch: 0 }; let act = null;
    if (!p) { if (t - seen > R.lost) reset(); return { ...none, pos }; }
    const g = read(p, ratio);
    if (g.palm) {   // open hand held still: back
      seen = t; calm = t + 260; const moved = palm && Math.hypot(g.x - px, g.y - py) > .07; if (!palm || moved) { palm = t; px = g.x; py = g.y; } edge = t; ready = false; n = 0;
      const k = Math.min(1, (t - palm) / R.palmMs); if (k === 1 && !palmDone) { palmDone = true; act = 'back'; } return { pos, closed: false, palm: palmDone ? 0 : k, act };
    }
    palm = 0; palmDone = false;
    if ((g.fist && !closed) || (!g.index && g.gap > R.far)) { if (t - seen > R.lost) reset(); return { ...none, pos }; }   // resting
    const slow = t - seen > R.slow; seen = t; if (!closed) open = Math.max(g.gap, open * .97); const near = Math.max(R.near[0], Math.min(R.near[1], open * .42)), far = Math.min(R.far, near + .12, Math.max(near + .03, open * .88));
    const [a, b, c, e] = R.area, lim = (v) => Math.max(0, Math.min(1, v)), x = fx.on(lim((g.x - a) / (b - a)), t), y = fy.on(lim((g.y - c) / (e - c)), t);
    past.push({ x, y, t, open: g.gap > far }); while (past.length > 1 && t - past[0].t > 500) past.shift();
    if (g.gap < far) { if (!held) { const s = past.filter((v) => v.open).pop(); held = s ? { x: s.x, y: s.y } : { x, y }; } } else held = null;   // while the fingers close the tip goes down: the light stays where it was
    if (g.gap > far) { ready = true; closed = false; n = 0; } else if (g.gap < near) { if ((++n > 1 || slow || (before && before < open * .75)) && ready) { ready = false; closed = true; act = 'press'; } } else n = 0;   // one reading alone can be a mistake: it takes two, or the fingers already seen closing, or a slow computer
    before = g.gap;
    if (held) calm = t + 260; pos = held || (pos && t < calm ? pos : { x, y });   // and when they open again it waits a moment
    const l = pos.x > 1 - R.edge ? 1 : pos.x < R.edge ? -1 : 0; if (l !== side) { side = l; edge = t; }
    if (l && !held && !act && t - edge > R.edgeMs && t - last > R.again) { last = t; act = l > 0 ? 'right' : 'left'; }
    return { pos, closed, palm: 0, act, pinch: closed ? 1 : Math.max(0, Math.min(1, (open - g.gap) / (open - near || 1))) };
  } };
}

const CSS = `
#vz-light{position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;opacity:0;transition:opacity .25s;z-index:70}#vz-light i{position:absolute;left:-60px;top:-60px;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--accent) 55%,transparent),color-mix(in srgb,var(--accent) 16%,transparent) 38%,transparent 68%)}
#vz-light b{position:absolute;left:-10px;top:-10px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px var(--accent),0 0 18px var(--accent);transition:transform .15s}#vz-light.hit::after{content:"";position:absolute;left:-26px;top:-26px;width:52px;height:52px;border-radius:50%;border:3px solid var(--accent);animation:vz-hit .5s ease-out both}@keyframes vz-hit{from{transform:scale(.4);opacity:1}to{transform:scale(1.9);opacity:0}}
#vz-light svg{position:absolute;left:-32px;top:-32px;transform:rotate(-90deg)}#vz-light circle{fill:none;stroke:var(--accent);stroke-width:5;stroke-linecap:round;stroke-dasharray:170;stroke-dashoffset:170}
#vz-eye{position:fixed;left:14px;bottom:12px;z-index:56;width:168px;overflow:hidden;border-radius:18px;color:var(--text);font-size:12.5px;line-height:1.35;background:color-mix(in srgb,var(--surface) 92%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--text) 14%,transparent),0 14px 34px -16px rgba(0,0,0,.6)}
#vz-eye .im{position:relative;height:112px}#vz-eye :is(video,canvas){position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#vz-eye video{transform:scaleX(-1)}#vz-eye p{margin:0;padding:8px 11px 4px}#vz-eye p::before{content:"";display:inline-block;width:8px;height:8px;margin-right:7px;border-radius:50%;background:#e5484d}
#vz-eye div:last-child{display:flex;gap:4px;padding:3px 7px 8px}#vz-eye button{flex:1;height:28px;border:0;border-radius:14px;font:inherit;color:inherit;cursor:pointer;background:color-mix(in srgb,var(--text) 9%,transparent)}#vz-eye button:hover{background:color-mix(in srgb,var(--accent) 24%,transparent)}
#vz-aim{position:fixed;inset:0;z-index:55;display:grid;place-content:center;justify-items:center;background:color-mix(in srgb,var(--bg) 91%,transparent);color:var(--text);font-size:18px}#vz-aim b{width:34px;height:34px;border-radius:50%;border:4px solid var(--accent)}#vz-aim p{position:absolute;left:0;right:0;top:calc(50% + 46px);margin:0;text-align:center}
`;
const BONES = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 10, 11, 12], [9, 13, 14, 15, 16], [13, 17, 18, 19, 20], [0, 17]], KEY = 'vision-hand-area';
// H: { t, aim(x, y) lights what is there, press(), back(), turn(d), scroll(d), busy(), off() }
export function createHand(H) {
  const { t } = H, mk = (tag, id, html) => { const e = document.createElement(tag); e.id = id; e.innerHTML = html; return e; };
  if (!document.getElementById('vz-hand-css')) document.head.append(mk('style', 'vz-hand-css', CSS));
  const light = mk('div', 'vz-light', '<i></i><b></b><svg width="64" height="64"><circle cx="32" cy="32" r="27"/></svg>'), ring = light.querySelector('circle'), dot = light.querySelector('b'), aim = mk('div', 'vz-aim', `<b></b><p>${t('Get comfortable and point your index finger here, still for a second')}</p>`);
  const eye = mk('div', 'vz-eye', `<div class="im"><canvas width="168" height="112"></canvas></div><p role="status"></p><div><button type="button" data-h="cal">${t('Calibrate')}</button><button type="button" data-h="off">${t('Turn off')}</button></div>`), g = eye.querySelector('canvas').getContext('2d'), line = eye.querySelector('p');
  const G = gestures(); let note = '', noteTo = 0, on = false, stream, video, worker, busy = false, cal = null, timer = 0, raf = 0, away = 0, t0 = 0, goal = null, X = 0, Y = 0, VX = 0, VY = 0, prev = 0, pace = 0, prevRead = 0, lazy = 0, reads = 0;
  try { const z = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(z) && z.length === 4 && z.every(Number.isFinite)) G.area(z); } catch {}
  const say = (s) => { if (line.textContent !== s) line.textContent = s; };
  function draw(p) { const w = 168, h = 112, k = h * 4 / 3 < w ? w / (h * 4 / 3) : 1, y0 = (h - h * k) / 2, at = (a) => [(1 - a.x) * w, y0 + a.y * h * k]; g.clearRect(0, 0, w, h); if (!p) return; g.strokeStyle = getComputedStyle(eye).getPropertyValue('--accent') || '#6366f1'; g.lineWidth = 2; for (const b of BONES) { g.beginPath(); b.forEach((i, n) => g[n ? 'lineTo' : 'moveTo'](...at(p[i]))); g.stroke(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(...at(p[8]), 4, 0, 7); g.fill(); }
  function frame(ts) {   // a short spring: ready, but without jerks between one reading and the next
    if (!on) return; const h = Math.min(.05, (prev ? ts - prev : 16) / 1000); prev = ts;
    if (goal) { const o = 2 / .062, z = o * h, e = 1 / (1 + z + .48 * z * z + .235 * z * z * z), s = (p, a, v) => { const c = p - a, q = (v + o * c) * h; return [a + (c + q) * e, (v - o * q) * e]; }; [X, VX] = s(X, goal.x * innerWidth, VX); [Y, VY] = s(Y, goal.y * innerHeight, VY); light.style.transform = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0)`; }
    raf = goal ? requestAnimationFrame(frame) : 0; if (!raf) prev = 0;
  }
  async function look() {
    if (!on || busy || document.hidden) return; if (video.readyState < 2) { timer = setTimeout(look, 60); return; }
    busy = true; t0 = performance.now();
    try { const img = await createImageBitmap(video, { resizeWidth: 320, resizeHeight: 240, resizeQuality: 'low' }); if (!on) return img.close(); worker.postMessage({ img, t: t0 }, [img]); } catch { busy = false; timer = setTimeout(look, 100); }
  }
  function got({ data: m }) {
    if (!on) return; if (m.error) { stop(); H.off(t('The hand cannot be read on this computer: {error}', { error: m.error })); return; } if (m.ready) return look();
    busy = false; reads++; const ts = performance.now(); let r;
    if (cal) { const c = cal(m.p, 4 / 3, m.t); r = { pos: { x: .5, y: .5 }, palm: c.k, act: null }; if (c.area) { calibrate(false); G.area(c.area); try { localStorage.setItem(KEY, JSON.stringify(c.area)); } catch {} } } else r = G.step(m.p, 4 / 3, m.t);
    if (m.p) { if (prevRead && ts - prevRead < 800) { pace = pace ? pace + (ts - prevRead - pace) * .06 : ts - prevRead; lazy = pace > 150 ? lazy + 1 : 0; } prevRead = ts; } else prevRead = 0;
    draw(m.p); if (r.pos && !goal) { X = r.pos.x * innerWidth; Y = r.pos.y * innerHeight; VX = VY = 0; } goal = r.pos; if (goal && !raf) raf = requestAnimationFrame(frame);
    light.style.opacity = r.pos ? 1 : 0; dot.style.transform = `scale(${(1 - .5 * (r.pinch || 0)).toFixed(2)})`;   // the light gets smaller while the fingers close
    ring.style.strokeDashoffset = 170 * (1 - r.palm);
    if (!cal) {
      const free = !H.busy(); if (r.pos && free) H.aim(r.pos.x * innerWidth, r.pos.y * innerHeight); else H.aim(null);
      if (!free && r.act === 'press') { note = t('First close the window in front'); noteTo = ts + 1800; }
      if (free) { if (r.act === 'press') { light.classList.remove('hit'); void light.offsetWidth; light.classList.add('hit'); if (!H.press()) { note = t('Nothing to open here'); noteTo = ts + 1400; } } else if (r.act === 'back') H.back(); else if (r.act) H.turn(r.act === 'right' ? 1 : -1); if (r.pos && !r.closed && !r.palm) H.scroll(r.pos.y < .05 ? -1 : r.pos.y > .95 ? 1 : 0, ts); }
    }
    say(cal ? t('Point at the center') : ts < noteTo ? note : r.palm ? t('Hold your hand still…') : lazy > 20 ? t('Slow computer: the light may jerk') : r.pos ? t('Following you') : m.p ? t('Raise your index finger') : t('No hand in sight'));
    const used = ts - t0; timer = setTimeout(look, Math.max(8, (m.p ? 66 : 160) - used, used * .15));   // no hand: it looks less often. A tired computer slows down by itself
  }
  function calibrate(v) { cal = v ? calibrator() : null; H.aim(null); if (v) document.body.append(aim); else aim.remove(); }
  const onHide = () => { clearTimeout(away); if (document.hidden) away = setTimeout(() => { if (on) { stop(); H.off(); } }, 30000); else if (on) { clearTimeout(timer); look(); } };   // page out of sight: no reading, and after half a minute the camera goes off
  eye.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.h === 'cal') calibrate(!cal); else { stop(); H.off(); } };
  async function start() {
    if (on) return; if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error(t('The browser gives the camera only to a safe address: open the app on this computer (localhost) or over https.'));
    let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 20, max: 30 }, facingMode: 'user' } }); } catch (e) { throw new Error(e.name === 'NotAllowedError' ? t('The camera is not allowed. Press the icon beside the address, allow the camera and try again.') : e.name === 'NotFoundError' ? t('No camera found.') : e.name === 'NotReadableError' ? t('Another program is using the camera.') : e.message); }
    if (!H.still()) { s.getTracks().forEach((x) => x.stop()); return; }   // Vision was closed while the browser was asking
    stream = s; on = true; busy = false; lazy = pace = prevRead = reads = 0; video = document.createElement('video'); video.muted = video.playsInline = true; video.srcObject = s; eye.querySelector('.im').prepend(video); s.getVideoTracks()[0].onended = () => { if (on) { stop(); H.off(t('The camera was disconnected.')); } };
    document.body.append(light, eye); say(t('Getting ready…')); document.addEventListener('visibilitychange', onHide); video.play().catch(() => {});
    worker = new Worker('/assets/hand-worker.js'); worker.onmessage = got; worker.onerror = () => got({ data: { error: 'worker' } }); worker.postMessage({ start: true });
  }
  function stop() {
    if (!on) return; on = busy = false; clearTimeout(timer); clearTimeout(away); cancelAnimationFrame(raf); raf = 0; document.removeEventListener('visibilitychange', onHide); stream.getTracks().forEach((x) => { x.onended = null; x.stop(); }); video.srcObject = null; video.remove(); worker.terminate(); worker = stream = null;
    G.reset(); goal = null; calibrate(false); light.style.opacity = 0; light.remove(); eye.remove(); draw(null);
  }
  return { start, stop, get on() { return on; }, get reads() { return reads; } };
}
