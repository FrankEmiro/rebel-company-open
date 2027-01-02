// Vision, the live view: a small window with the person you are talking to, or the office you are in, in 3D or flat as chosen on the building.
// It floats at the bottom left, outside the wall of panels: when you turn it swings after you, and the camera inside goes round a little. In a Vision of yours it is a panel like the others.
const CSS = `
#vz-look{position:fixed;left:14px;bottom:62px;z-index:46;width:var(--lw,270px);transform-origin:0 100%;opacity:0;visibility:hidden;transition:opacity .45s,visibility 0s .45s;border-radius:22px;overflow:hidden;color:var(--text);background:linear-gradient(var(--shine),transparent 90px),color-mix(in srgb,var(--surface) 86%,transparent);box-shadow:inset 0 0 0 1px var(--rim),var(--lift)}
#vz-look.in{opacity:1;visibility:visible;transition:opacity .6s .1s}
.vz-lk{display:flex;flex-direction:column;height:100%;min-height:0}
.vz-lk .pic{position:relative;flex:1;min-height:0;margin:6px 6px 0;border-radius:17px;overflow:hidden;background:linear-gradient(var(--sky-top,#cfe6f7),var(--sky-bot,#eef4fb))}#vz-look .pic{flex:none;height:var(--lh,190px);transition:height .5s cubic-bezier(.25,.9,.25,1)}
.vz-lk canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .5s;cursor:grab;touch-action:none}.vz-lk canvas.on{opacity:1}.vz-lk canvas.hit{cursor:pointer}.vz-lk canvas:active{cursor:grabbing}.vz-lk :is(canvas,.flat)[hidden]{display:none}
.vz-lk footer{flex:none;display:flex;align-items:center;gap:2px;padding:7px 8px 8px 14px}.vz-lk footer>div{flex:1;min-width:0}.vz-lk b.n{display:block;font-size:14px;font-weight:650;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vz-lk .l{display:block;font-size:12px;line-height:1.3;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vz-lk .l.ask{color:color-mix(in srgb,#f59e0b 70%,var(--text));font-weight:600}
.vz-lk footer button,#vz-look0{display:grid;place-items:center;flex:none;width:32px;height:32px;padding:0;border:0;border-radius:50%;background:none;color:inherit;font-size:16px;cursor:pointer}.vz-lk footer button:hover,#vz-look0:hover{background:color-mix(in srgb,var(--accent) 20%,transparent)}.vz-lk footer button[hidden]{display:none}.vz-far .vz-lk [data-l=hide]{display:none}
#vz-look0{position:fixed;left:14px;bottom:62px;z-index:46;width:42px;height:42px;color:var(--text);background:color-mix(in srgb,var(--surface) 88%,transparent);box-shadow:inset 0 0 0 1px var(--rim),var(--lift)}#vz-look0[hidden]{display:none}body.vz-lv .sidebar:not(.vz-front){-webkit-mask-image:linear-gradient(#000 calc(100% - var(--lx) - 46px),transparent calc(100% - var(--lx)));mask-image:linear-gradient(#000 calc(100% - var(--lx) - 46px),transparent calc(100% - var(--lx)))}body.vz-ed :is(#vz-look,#vz-look0){visibility:hidden;opacity:0}
.vz-lk .flat{position:absolute;inset:0;display:flex;flex-wrap:wrap;align-content:flex-end;align-items:flex-end;justify-content:center;gap:10px 6px;padding:12px 10px 30px;overflow:hidden;background:linear-gradient(color-mix(in srgb,var(--rc) 20%,var(--surface)) calc(100% - 42px),color-mix(in srgb,var(--rc) 42%,#8b6b4a) calc(100% - 42px),color-mix(in srgb,var(--rc) 24%,var(--surface)) calc(100% - 38px))}
.vz-lk .flat button{position:relative;border:0;padding:0;background:none;cursor:pointer;color:inherit}.vz-lk .flat .d{position:relative;display:block;height:9px;margin:-5px -3px 0;border-radius:3px;background:color-mix(in srgb,var(--rc) 35%,#8b6b4a);box-shadow:0 3px 0 rgba(0,0,0,.16)}.vz-lk .flat .m{position:absolute;right:0;bottom:8px;width:32%;height:26%;min-height:13px;border-radius:3px;background:#334155;box-shadow:0 0 0 2px #1f2937}
.vz-lk .flat .w .m{background:#7dd3fc;box-shadow:0 0 0 2px #0369a1,0 0 14px rgba(125,211,252,.9);animation:vzmon 1.6s ease-in-out infinite}@keyframes vzmon{50%{filter:brightness(1.35)}}.vz-lk .flat .a::after{content:'!';position:absolute;right:-5px;top:-6px;width:21px;height:21px;border-radius:50%;background:#f59e0b;color:#fff;font:800 14px/21px system-ui;text-align:center}
.vz-lk .flat .big{cursor:default;padding-bottom:0}.vz-lk .flat.one{align-content:center;padding:0 10px;background:radial-gradient(circle at 50% 42%,color-mix(in srgb,var(--rc) 8%,var(--surface)),color-mix(in srgb,var(--rc) 30%,var(--surface)))}@media(prefers-reduced-motion:reduce){.vz-lk .flat .w .m{animation:none}#vz-look,.vz-lk .pic{transition:none!important}}
`;

export function createLook(X) {
  const { H, t, esc, I, mk, calm } = X;
  if (!document.getElementById('vz-css3')) { const s = mk('style', 'vz-css3'); s.textContent = CSS; document.head.appendChild(s); }
  const el = mk('aside', 'vz-look'), dot = mk('button', 'vz-look0', '', I('cube')), box = mk('div', '', 'vz-lk', `<div class="pic"><canvas></canvas><div class="flat" hidden></div></div><footer><div><b class="n"></b><span class="l"></span></div><button type="button" data-l="swap"></button><button type="button" data-l="hide" title="${t('Hide the live view')}" aria-label="${t('Hide the live view')}">${I('minus')}</button></footer>`);
  el.setAttribute('aria-label', t('Live view')); dot.type = 'button'; dot.title = t('Show the live view'); dot.setAttribute('aria-label', dot.title); el.append(box);
  const q = (s) => box.querySelector(s), cv = q('canvas'), flat = q('.flat'), name = q('.n'), line = q('.l'), swap = q('[data-l=swap]');
  let on = false, tile = null, shut = false, flip = false, base = '', here = '', sel = 0, picked = false, eng = null, seq = 0, want = 2, slow = (navigator.hardwareConcurrency || 8) <= 4, still = 0, ro = null, rz = 0; try { shut = localStorage.getItem('vision-live') === '0'; } catch {}

  function who() {   // who, or which office, is in front of you now. flip: you asked for the other one. Somebody called to the home counts as in front of you
    const d = X.desk(), s = H.sel(), h = H.here(); if (h !== here) { here = h; picked = false; } else if (s.id !== sel) picked = true; sel = s.id;
    const a = d ? { o: d.o, id: d.id } : { o: s.pv || h, id: !s.pv && (s.called || (tile && picked)) ? s.id || 0 : 0 }, k = `${a.o}/${a.id}`; if (k !== base) { base = k; flip = false; }
    const u = X.off(a.o); if (!u) return null; const team = u.team || [], p = team.find((e) => e.id === (a.id || (a.o === h && s.id))) || null; return { u, e: !!a.id !== flip ? p : null, other: !!p, team };
  }
  const shown = () => !!tile || (on && !shut && !X.mine() && !X.wide() && !H.look.shown());
  function size() {   // alone on that side it is tall, beside the steps it is low
    const d = X.desk(), w = Math.round(Math.max(232, Math.min(330, innerWidth * .19))), tall = d && !d.left; el.style.setProperty('--lw', `${w}px`); el.style.setProperty('--lh', `${Math.round(tall ? Math.min(w * 1.15, innerHeight * .42) : Math.min(w * .7, innerHeight * .27))}px`); document.body.style.setProperty('--lx', `${Math.round((el.offsetHeight - 8) * 1.14)}px`);   // the list ends above it, until you turn to the list
  }
  async function draw() {
    if (!on && !tile) return; const see = shown(); el.classList.toggle('in', see && !tile); document.body.classList.toggle('vz-lv', see && !tile); dot.hidden = !(on && shut && !tile && !X.mine() && !X.wide() && !H.look.shown()); if (!see) { if (eng) eng.hold(true); return; } size();
    const w = who(); if (!w) { el.classList.remove('in'); return; } const { u, e, team } = w, set = (n, v) => { if (n.textContent !== v) n.textContent = v; }, at = team.filter((x) => x.working).length, ask = e ? e.asks : 0;
    set(name, e ? e.name : u.company ? t('Management') : u.name); set(line, e ? (ask ? t('Needs you') : e.working ? t('At work') : e.role || u.name) : [team.length === 1 ? t('1 employee') : `${team.length} ${t('employees')}`, at ? t('{n} at work', { n: at }) : ''].filter(Boolean).join(' · ')); line.classList.toggle('ask', !!ask);
    swap.hidden = !w.other; const st = e ? t('See the office') : t('See the person'); if (swap.title !== st) { swap.title = st; swap.setAttribute('aria-label', st); swap.innerHTML = I(e ? 'buildings' : 'user'); }
    const sk = H.look.sky(), pic = q('.pic'); pic.style.setProperty('--sky-top', sk.top); pic.style.setProperty('--sky-bot', sk.bot);
    const my = ++seq, three = H.look.is3d() ? await H.look.three() : null; if (my !== seq || (!on && !tile)) return; if (!three && eng) eng.off(); eng = three;
    const got = eng ? eng.set(cv, u.company ? '@' : u.id, e ? e.id : 0) : '', ok = got === (e ? 'person' : 'room'); cv.hidden = !ok; flat.hidden = ok; cv.setAttribute('aria-label', name.textContent);
    if (ok) { if (performance.now() > still) eng.hold(false); eng.sway((want - 2) * .17); return; } if (eng) eng.hold(true);
    flat.style.setProperty('--rc', u.color || 'var(--accent)'); const cls = (x) => `${x.working ? 'w ' : ''}${x.asks ? 'a ' : ''}`, W = pic.clientWidth || 260, Hh = pic.clientHeight || 180, n = Math.min(12, team.length), f = e ? Math.min(W * .74, Hh * .7) : Math.max(34, Math.min(74, Math.sqrt((W - 20) * (Hh - 40) / Math.max(1, n)) * .72));
    flat.classList.toggle('one', !!e);
    const html = e ? `<button type="button" class="big ${cls(e)}" tabindex="-1">${H.face(e, Math.round(f), false)}<span class="d"><i class="m"></i></span></button>` : team.slice(0, n).map((x) => `<button type="button" class="${cls(x)}" data-p="${x.id}" title="${esc(x.name)}" aria-label="${esc(x.name)}">${H.face(x, Math.round(f), false)}<span class="d"><i class="m"></i></span></button>`).join(''); if (flat.__h !== html) { flat.__h = html; flat.innerHTML = html; }
  }
  // it swings after you, a little late; the camera inside goes round by itself
  function follow(v, ms = 0) {
    want = v; const d = v - 2, a = Math.max(3, Math.min(34, 17 + d * 8)); el.style.transition = calm.matches || !ms ? '' : `transform ${ms > 300 ? Math.round(ms * 1.5) : 260}ms ${ms > 300 ? 'cubic-bezier(.3,1.5,.5,1)' : 'ease-out'},opacity .5s`;
    el.style.transform = `perspective(900px) translate3d(${(-d * 7).toFixed(1)}px,0,0) rotateY(${a.toFixed(1)}deg) rotateX(${(-d * .8).toFixed(1)}deg)`; if (eng) eng.sway(d * .17); if (ms > 300) watch(ms);
  }
  let w0 = 0; function watch(ms) {   // on a slow computer the picture waits while you turn: what moves must stay smooth
    if (!eng || cv.hidden || !shown()) return; if (slow) { still = performance.now() + ms + 100; eng.hold(true); clearTimeout(w0); w0 = setTimeout(() => { if (eng && shown()) eng.hold(false); }, ms + 120); return; }
    const me = ++w0, t0 = performance.now(); let n = 0; const f = (x) => { if (me !== w0) return; n++; if (x - t0 < ms) return requestAnimationFrame(f); if (n > 5 && (x - t0) / n > 24) slow = true; }; requestAnimationFrame(f);
  }
  function hide(v) { shut = v; try { localStorage.setItem('vision-live', v ? '0' : '1'); } catch {} draw(); X.moved(); }
  dot.onclick = () => hide(false); swap.onclick = () => { flip = !flip; draw(); }; q('[data-l=hide]').onclick = () => hide(true);
  flat.onclick = (ev) => { const b = ev.target.closest('[data-p]'), w = b && who(); if (w) X.person(w.u.id, Number(b.dataset.p), b); };
  let dn = null; const spot = (ev) => eng && eng.at(ev.offsetX / cv.clientWidth, ev.offsetY / cv.clientHeight);   // drag: you go round. A click on somebody: you go to them
  cv.onpointerdown = (ev) => { if (ev.button) return; dn = { x: ev.clientX, y: ev.clientY, far: false }; try { cv.setPointerCapture(ev.pointerId); } catch {} ev.stopPropagation(); };
  cv.onpointermove = (ev) => { if (!dn) { const h = spot(ev), w = who(); cv.classList.toggle('hit', !!h && !(w && w.e)); cv.title = h && !(w && w.e) ? h.name : ''; return; } const x = ev.clientX - dn.x, y = ev.clientY - dn.y; if (!dn.far && Math.hypot(x, y) < 5) return; dn.far = true; dn.x = ev.clientX; dn.y = ev.clientY; if (eng) eng.drag(-x * .008, y * .005); };
  cv.onpointerup = (ev) => { const d = dn; dn = null; if (!d || d.far) return; const w = who(), h = w && !w.e && spot(ev); if (h) X.person(w.u.id, h.id, cv); }; cv.onpointercancel = () => { dn = null; };
  return {
    draw, follow, sway(a) { if (tile && eng) eng.sway(a); },
    // how much of the left side it takes, from the bottom of the window: the steps beside the chat end above it
    get space() { return on && !shut && !tile && !X.mine() ? el.offsetHeight + 62 + 12 : 0; },
    open() { on = true; here = H.here(); sel = H.sel().id; picked = false; document.body.append(el, dot); dot.hidden = true; follow(2); ro = new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(draw, 90); }); ro.observe(box); const o = document.getElementById('overview'); if (o) ro.observe(o); draw(); },
    dock(e) { tile = e; e.append(box); ro && ro.observe(e); setTimeout(draw, 60); }, undock() { const e = tile; tile = null; if (ro && e) ro.unobserve(e); el.append(box); draw(); },
    close() { on = false; seq++; if (ro) ro.disconnect(); ro = null; if (eng) eng.off(); eng = null; cv.classList.remove('on'); tile = null; el.append(box); document.body.classList.remove('vz-lv'); document.body.style.removeProperty('--lx'); el.classList.remove('in'); el.remove(); dot.remove(); },
  };
}
