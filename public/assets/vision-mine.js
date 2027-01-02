// Your own Visions: a named composition of panels. You start from an empty space, every panel there is opens around it like a fan, and you drag in the ones you want.
// The panels never overlap: a composition is made of columns, each with one or more panels. The list, the chat and the board are the real ones, put somewhere else;
// the others are drawn here. The default Vision (vision.js) knows nothing of all this: when one of yours is on, it simply stands still.
const CSS = `
body.vz-my #officeApp{visibility:hidden;transform-origin:0 0}
body.vz-my :is(#officeApp,.main,.work,.center){transform-style:flat}
body.vz-my :is(.main,.work){transform:none!important}
body.vz-my .vz-t{visibility:visible;transform-origin:50% 50%!important;position:fixed!important;left:var(--tx)!important;top:var(--ty)!important;width:var(--tw)!important;height:var(--th)!important;margin:0!important;min-width:0!important;max-width:none!important;max-height:none!important;box-sizing:border-box;opacity:1;flex:none;align-self:auto!important}
body.vz-my .vz-t.vz-hid{visibility:hidden!important;pointer-events:none}body.vz-my .vz-t.vz-hid *{visibility:hidden!important}
body.vz-my .center.vz-t::before{inset:0}
body.vz.vz-my .center.vz-t #apFrame iframe{pointer-events:auto}
body.vz-my .board.vz-t:not(.vz-pt) .bvtab:not(#bvBoard),body.vz-my .vz-t :is(#btnBdC,#btnSbC){display:none}body.vz-my .vz-pt>.board-h{font:650 17px/1.3 inherit;font-family:inherit;letter-spacing:0}body.vz-my #vz-keys{max-width:calc(50vw - 130px)}
body.vz-my .vz-pt{display:flex;flex-direction:column}.vz-pt>.scroll{flex:1;min-height:0;overflow:auto}
body.vz-my .vz-low .addtask{display:flex;flex-direction:row;gap:8px;padding-top:8px;padding-bottom:10px}body.vz-my .vz-low .addtask>input{flex:1;min-width:0;margin:0}body.vz-my .vz-low .addtask select{width:104px;min-width:0}
body.vz-my .sidebar.vz-t{-webkit-mask-image:linear-gradient(#000 calc(100% - 34px),transparent);mask-image:linear-gradient(#000 calc(100% - 34px),transparent)}
.vz-t.vz-act{outline:2px solid color-mix(in srgb,var(--accent) 70%,transparent);outline-offset:2px;border-radius:24px}
.vz-far .vz-ap{flex:1;min-height:0;margin:0 10px 10px;border-radius:16px;overflow:hidden}.vz-far .vz-ap iframe{display:block;width:100%;height:100%;border:0}
.vz-far .vz-say{display:flex;gap:8px;padding:8px 12px 12px;align-items:flex-end}.vz-say textarea{flex:1;min-width:0;min-height:42px;max-height:120px;resize:none;border-radius:21px;padding:10px 15px;font:inherit}.vz-say .btn{min-height:42px;border-radius:21px;padding:0 16px}
.vz-far .vz-msgs{padding:6px 14px 8px}.vz-gone{padding:30px 20px;text-align:center;color:var(--muted)}
#vz-sets{position:fixed;left:14px;bottom:10px;z-index:50;max-width:calc(50vw - 330px);display:flex;gap:3px;align-items:center;padding:4px;border-radius:22px;font-size:13px;color:var(--text);background:linear-gradient(var(--shine),transparent),color-mix(in srgb,var(--surface) 82%,transparent);box-shadow:inset 0 0 0 1px var(--rim),var(--lift);opacity:0;transform:translateY(60px);transition:transform .8s .5s var(--ease),opacity .5s .5s}
body.vz-my #vz-sets{max-width:calc(50vw - 210px)}body.vz-in #vz-sets{opacity:1;transform:none}
#vz-sets>div{display:flex;gap:3px;overflow-x:auto;scrollbar-width:none;border-radius:16px}#vz-sets>div::-webkit-scrollbar{display:none}
#vz-sets button{height:32px;min-width:32px;padding:0 12px;border:0;border-radius:16px;background:none;color:inherit;font:inherit;white-space:nowrap;cursor:pointer;flex:none}#vz-sets button.ic{padding:0}#vz-sets button:hover{background:color-mix(in srgb,var(--accent) 16%,transparent)}
#vz-sets button[aria-pressed=true]{background:var(--accent);color:var(--on-accent,#fff)}
body.vz-ed :is(#vz-dock,#vz-sets,#vz-keys){opacity:0!important;pointer-events:none;visibility:hidden}
#vz-ed{position:fixed;inset:0;z-index:55;color:var(--text);font-size:13.5px;user-select:none;-webkit-user-select:none}
#vz-ed .room{position:absolute;border-radius:26px;box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--accent) 45%,transparent);transition:box-shadow .25s,background .25s}
#vz-ed .room.none{box-shadow:none;border:2px dashed color-mix(in srgb,var(--accent) 60%,transparent);background:color-mix(in srgb,var(--surface) 26%,transparent);display:grid;place-items:center;text-align:center}#vz-ed .room p{max-width:340px;font-size:17px;line-height:1.45;font-weight:550;padding:20px}#vz-ed .room:not(.none) p{display:none}
#vz-ed .fan{position:absolute;top:22px;bottom:96px;display:flex;flex-direction:column;gap:2px}#vz-ed .fan>div{overflow:auto;padding:4px 6px 20px;scrollbar-width:thin;-webkit-mask-image:linear-gradient(#000 calc(100% - 24px),transparent);mask-image:linear-gradient(#000 calc(100% - 24px),transparent)}#vz-ed.boom .fan>div{overflow:visible;-webkit-mask-image:none;mask-image:none}
#vz-ed h3{font-size:12.5px;font-weight:600;color:var(--muted);margin:12px 6px 8px}#vz-ed h3:first-child{margin-top:0}
#vz-ed .card{display:flex;gap:11px;align-items:center;width:100%;margin:0 0 8px;padding:10px 12px;border:0;border-radius:17px;text-align:left;font:inherit;color:inherit;cursor:grab;touch-action:none;background:linear-gradient(var(--shine),transparent 70px),color-mix(in srgb,var(--surface) 72%,transparent);box-shadow:inset 0 0 0 1px var(--rim),0 14px 26px -16px rgba(0,0,0,.5);transition:box-shadow .2s,opacity .25s}
#vz-ed .card:hover,#vz-ed .card:focus-visible{outline:0;box-shadow:inset 0 0 0 2px var(--accent),0 18px 30px -14px rgba(0,0,0,.5)}#vz-ed .card>div:last-child{min-width:0}#vz-ed .card b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#vz-ed .card .s{display:block;color:var(--muted);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#vz-ed .card .vz-ic{width:36px;height:36px}#vz-ed .card[disabled]{opacity:.35;cursor:default}
#vz-ed .card.fly{position:fixed;left:0;top:0;width:230px;margin:0;z-index:5;pointer-events:none;cursor:grabbing;box-shadow:inset 0 0 0 2px var(--accent),0 40px 60px -20px rgba(0,0,0,.55);background:color-mix(in srgb,var(--surface) 94%,transparent)}
#vz-ed .box{position:absolute;border-radius:18px;cursor:grab;touch-action:none;background:color-mix(in srgb,var(--accent) 5%,transparent)}#vz-ed .box:hover{box-shadow:inset 0 0 0 2px var(--accent)}
#vz-ed .box span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;gap:7px;align-items:center;max-width:calc(100% - 20px);padding:8px 14px;border-radius:18px;font-weight:600;white-space:nowrap;overflow:hidden;background:color-mix(in srgb,var(--surface) 92%,transparent);box-shadow:inset 0 0 0 1px var(--rim),var(--lift)}
#vz-ed .box button{position:absolute;right:8px;top:8px;width:30px;height:30px;border:0;border-radius:50%;cursor:pointer;color:var(--text);background:color-mix(in srgb,var(--surface) 92%,transparent);box-shadow:inset 0 0 0 1px var(--rim)}#vz-ed .box button:hover{background:var(--accent);color:var(--on-accent,#fff)}
#vz-ed .bar{position:absolute;touch-action:none;border-radius:8px}#vz-ed .bar::after{content:'';position:absolute;inset:0;margin:auto;border-radius:4px;background:color-mix(in srgb,var(--accent) 70%,transparent)}#vz-ed .bar.v{cursor:col-resize}#vz-ed .bar.v::after{width:5px;height:54px}#vz-ed .bar.h{cursor:row-resize}#vz-ed .bar.h::after{height:5px;width:54px}
#vz-ed .land{position:absolute;border-radius:18px;pointer-events:none;background:color-mix(in srgb,var(--accent) 34%,transparent);box-shadow:inset 0 0 0 2.5px var(--accent);transition:left .16s,top .16s,width .16s,height .16s}#vz-ed .land[hidden]{display:none}
#vz-ed footer{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);display:flex;gap:8px;align-items:center;padding:8px;border-radius:30px;background:linear-gradient(var(--shine),transparent),color-mix(in srgb,var(--surface) 90%,transparent);box-shadow:inset 0 0 0 1px var(--rim),var(--lift)}
#vz-ed footer input{width:240px;height:44px;border-radius:22px;padding:0 18px;font:inherit;font-size:15px}#vz-ed footer .btn{min-height:44px;border-radius:22px;padding:0 18px;white-space:nowrap}
#vz-ed .tip{position:absolute;left:50%;transform:translateX(-50%);color:var(--muted);text-align:center;white-space:nowrap}
`;
const GAP = 16, MAXC = 4, MAXT = 6, EASE = 'cubic-bezier(.22,.9,.25,1)';

export function createMine(X) {
  const { H, t, esc, I, mk, app, body, $, vis, calm, req, fail } = X;
  if (!document.getElementById('vz-css2')) { const s = mk('style', 'vz-css2'); s.textContent = CSS; document.head.appendChild(s); }
  // ── every panel there is: icon, name, what it shows, how wide it likes to be, how wide it may get ──
  const KINDS = {
    people: ['users', t('People'), t('Offices and employees'), 1, 560], chat: ['chat-circle', t('Chat'), t('The full chat, of whoever you choose'), 1.8, 1000], live: ['cube', t('Live view'), t('The office, or the person you talk to'), 1.2, 900], board: ['chalkboard', t('Board'), t('The tasks of the office'), 1.3, 1000],
    folders: ['folder', t('Folders'), t('Where the team works'), 1.1, 680], apps: ['app-window', t('Apps'), t('The list of your apps'), 1, 620], now: ['pulse', t('Right now'), t('Who is working, everywhere'), 1, 560], you: ['hand-palm', t('For you'), t('What waits for your yes'), 1, 620],
    offices: ['buildings', t('Offices'), t('All of them, one press away'), 1, 560], steps: ['list-checks', t('Steps'), t('What those at work tell, step by step'), 1, 700], files: ['files', t('Files'), t('The latest ones of the office'), 1, 620],
  };
  let list = [], cur = null, cols = [], on = false, tiles = new Map(), zoom = '', act = '', pos = 0, easeEnd = 0, calmT = 0, ed = null, home = null, ready = false;
  const pill = mk('nav', 'vz-sets'); pill.setAttribute('aria-label', t('Your Visions'));
  const appsOf = () => H.apps().filter((a) => a.live && a.page && a.on), who = (k) => { const [o, id] = k.slice(5).split('/'), u = X.off(o), e = u && (u.team || []).find((x) => x.id === Number(id)); return e ? { o, u, e } : null; };
  const info = (k) => { if (KINDS[k]) return KINDS[k]; if (k.startsWith('app:')) { const a = H.apps().find((x) => x.id === k.slice(4)); return ['app-window', a ? a.name : t('App'), a ? a.what : '', 1.7, 1200]; } const w = who(k); return ['chat-circle', w ? w.e.name : t('Chat'), w ? w.u.name : '', 1.3, 800]; };
  const keys = (c = cols) => c.flatMap((x) => x.items.map((y) => y.k)), has = (k) => on && keys().includes(k), copy = (x) => JSON.parse(JSON.stringify(x));

  // ── where everything stands ──
  const room = () => ({ x: 20, y: 18, w: innerWidth - 40, h: innerHeight - 78 });
  function boxes(c, R = room()) {
    const cap = c.reduce((a, x) => a + Math.max(...x.items.map((y) => info(y.k)[4])), 0) + GAP * (c.length - 1), W = Math.min(R.w, cap), sw = c.reduce((a, x) => a + x.w, 0), out = []; let x = R.x + (R.w - W) / 2;
    c.forEach((col, ci) => { const w = (W - GAP * (c.length - 1)) * col.w / sw, sh = col.items.reduce((a, y) => a + y.h, 0); let y = R.y; col.items.forEach((it, ii) => { const h = (R.h - GAP * (col.items.length - 1)) * it.h / sh; out.push({ k: it.k, x, y, w, h, ci, ii }); y += h + GAP; }); x += w + GAP; });
    return out;
  }
  const els = (k) => (tiles.get(k) || {}).els || [], face_ = (k) => els(k).find(vis) || null;
  // ── depth: the column you look at stands straight, exactly in its place, so its letters stay sharp. The others step back and turn towards you.
  // Each keeps its own middle on the screen and only gets narrower: whatever you look at, the panels never cover each other nor leave the window ──
  const P = 1250, colOf = (k) => Math.max(0, cols.findIndex((c) => c.items.some((y) => y.k === k)));
  function stand(b, R) {
    const d = b.ci - pos, n = Math.abs(d), vx = R.x + R.w / 2 - b.x - b.w / 2, vy = R.y + R.h / 2 - b.y - b.h / 2; let a = 0, z = 0, sx = 0;
    if (!ed && !zoom && n > .001) { const g = n < 1 ? 21 * n : 21 + 6 * (n - 1), q = g * Math.PI / 180, h = b.w / 2; a = -Math.sign(d) * g; z = -24 * n - h * Math.sin(q); const e = h * Math.sin(a * Math.PI / 180), s1 = P / (P - z + e), s2 = P / (P - z - e); sx = (-2 * vx - h * Math.cos(q) * (s1 - s2)) / (s1 + s2) + vx; }
    return `translate(${vx.toFixed(1)}px,${vy.toFixed(1)}px) perspective(${P}px) translate(${(-vx).toFixed(1)}px,${(-vy).toFixed(1)}px) translate3d(${sx.toFixed(2)}px,0px,${z.toFixed(2)}px) rotateY(${a.toFixed(3)}deg)`;
  }
  function ease(ms, soft = true) {   // from here on, for this long, the panels glide to their new place
    if (calm.matches) return; easeEnd = performance.now() + ms; const tr = `transform ${ms}ms ${soft ? 'cubic-bezier(.25,.9,.25,1)' : 'ease-out'}`; for (const k of tiles.keys()) els(k).forEach((e) => { e.style.transition = tr; }); X.sky(tr); body.classList.add('vz-move'); clearTimeout(calmT); calmT = setTimeout(() => { body.classList.remove('vz-move'); lay(); }, ms + 60);
  }
  function face(sway = true) {   // turn to the chosen panel
    const to = colOf(act), from = pos; if (to === from) return lay(); ease(850); pos = to; lay();
    if (sway && !zoom && !ed && !calm.matches) { const s = Math.sign(to - from) * .6; cols[to].items.forEach((y) => { const e = face_(y.k); if (e) e.animate([[14, 0], [14, .1], [-3.2, .55], [1, .78], [0, 1]].map(([d, offset]) => ({ transform: `perspective(${P}px) rotateY(${d * s}deg)`, offset, easing: 'ease-in-out' })), { duration: 1400, composite: 'add' }); }); }
  }
  function slide(v, ms = 120) { if (!on || ed || zoom || cols.length < 2) return false; pos = Math.max(-.12, Math.min(cols.length - .88, v)); ease(ms, false); lay(); return true; }
  function rest() { if (!on || ed || zoom) return; const c = Math.max(0, Math.min(cols.length - 1, Math.round(pos))); if (cols.length && colOf(act) !== c) act = cols[c].items[0].k; ease(600); pos = c; lay(); }

  function lay() {
    if (!on) return; const R = room(), glides = performance.now() < easeEnd, r = zoom && R, chat = $('#body'), low = vis(chat) && chat.scrollHeight - chat.scrollTop - chat.clientHeight < 60;
    for (const b of boxes(cols)) { let z = b; if (zoom === b.k) { const w = Math.min(r.w, info(b.k)[4] + 240); z = { x: r.x + (r.w - w) / 2, y: r.y, w, h: r.h }; } const m = stand(b, R); for (const e of els(b.k)) { if (!glides) e.style.transition = 'none'; e.style.transform = zoom === b.k ? 'none' : m; for (const [n, v] of [['--tx', z.x - app.__ox], ['--ty', z.y - app.__oy], ['--tw', z.w], ['--th', z.h]]) e.style.setProperty(n, `${Math.round(v)}px`); e.classList.toggle('vz-hid', !!zoom && zoom !== b.k); e.classList.toggle('vz-low', z.h < 360); e.classList.toggle('vz-act', act === b.k && !ed && X.kb() && keys().length > 1); } }
    X.sky(null, (pos - (cols.length - 1) / 2) * 21); if (low) chat.scrollTop = chat.scrollHeight; if (ed) { scale(); edit_(); }
  }
  const seen = () => new Map([...tiles.keys()].map((k) => [k, face_(k)]).filter(([, e]) => e).map(([k, e]) => [k, e.getBoundingClientRect()]));
  function glide(was) {   // each panel comes from where it was; a new one comes forward
    if (calm.matches) return; let i = 0;
    for (const k of tiles.keys()) { const e = face_(k); if (!e) continue; const a = was.get(k), b = e.getBoundingClientRect(), s = ed ? ed.s : 1; if (a && a.width) { const dx = (a.left + a.width / 2 - b.left - b.width / 2) / s, dy = (a.top + a.height / 2 - b.top - b.height / 2) / s; if (Math.hypot(dx, dy) > 2) e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 620, easing: EASE, composite: 'add' }); } else { const o = { duration: 680, delay: i++ * 55, easing: EASE, fill: 'backwards' }; e.animate([{ transform: 'perspective(1200px) translateZ(-260px) rotateX(7deg)' }, { transform: 'none' }], { ...o, composite: 'add' }); e.animate([{ opacity: 0 }, { opacity: 1, offset: .6 }, { opacity: 1 }], o); } }
  }

  // ── the panels drawn here ──
  const top_ = (k, pic = '') => { const [ic, n, s] = info(k); return `<header class="p">${pic || `<span class="vz-ic">${I(ic)}</span>`}<div><h2>${esc(n)}</h2><p data-sub>${esc(s)}</p></div></header>`; };
  const put = (e, html) => { const b = e.querySelector('.in'); if (!b || e.__h === html) return; e.__h = html; const y = b.scrollTop; b.innerHTML = html; b.scrollTop = y; };
  function make(k) {
    if (k === 'people') return { els: [$('.sidebar')] }; if (k === 'chat') return { els: [$('.center'), $('#projScreen')].filter(Boolean) }; if (k === 'board') return { els: [$('.board')] }; if (k === 'now') return { els: [X.now] }; if (k === 'you') return { els: [X.you] };
    if (k === 'folders' || k === 'apps') { const e = mk('section', '', `board vz-pt ${k === 'folders' ? 'folderview' : 'appsview'}`, `<div class="board-h">${I(info(k)[0])}<span>${esc(info(k)[1])}</span></div>`), p = $(k === 'folders' ? '#folders' : '#appsPane'), mark = document.createComment(k); p.before(mark); e.append(p); app.append(e); return { els: [e], own: true, back: () => mark.replaceWith(p) }; }
    const e = mk('section', '', 'vz-far'), T = { els: [e], own: true }; app.append(e); e.addEventListener('click', X.click);
    if (k === 'live') { X.look.dock(e); T.back = () => X.look.undock(); T.draw = () => X.look.draw(); }
    else if (k === 'offices') { e.innerHTML = `${top_(k)}<div class="in"></div>`; T.draw = () => put(e, X.officeRows()); T.draw(); }
    else if (k === 'steps') {
      e.innerHTML = `${top_(k)}<div class="in"></div>`;
      T.load = async () => { const o = H.here(), w = ((X.off(o) || {}).team || []).filter((x) => x.working).slice(0, 6), l = await Promise.all(w.map((x) => req(o, `/api/events?steps=1&employee=${encodeURIComponent(x.name)}`).catch(() => []))); if (o !== H.here()) return; put(e, w.map((x, i) => `<button class="vz-row busy" data-go="${esc(o)}/${x.id}">${H.face(x, 38, false)}<div><b>${esc(x.name)}</b></div></button><div class="vz-live">${l[i].filter((y) => y.type === 'text').slice(0, 4).map((y) => `<div class="st"><time>${H.when(y.ts)}</time><p>${esc(X.plain(y.text).slice(0, 500))}</p></div>`).join('') || `<b>${t('Working…')}</b>`}</div>`).join('') || `<p class="vz-gone">${t('Nobody is working here now.')}</p>`); };
    } else if (k === 'files') {
      e.innerHTML = `${top_(k)}<div class="in"></div>`; let last = 0, at = '';
      T.load = async () => { const o = H.here(); if (o === at && Date.now() - last < 8000) return; last = Date.now(); at = o; const r = await req(o, '/api/made', 'POST', { all: true }); if (o === H.here()) put(e, r.files.slice(0, 30).map((y) => `<button class="vz-row" data-f="${esc(y.path)}" data-e2="${y.emp}" title="${esc(y.path)}"><span class="vz-ic">${I(X.icon(y.name))}</span><div><b>${esc(y.name)}</b><span class="s">${esc((((X.off(o) || {}).team || []).find((z) => z.id === y.emp) || {}).name || '')} · ${X.ago(y.ts)}</span></div></button>`).join('') || `<p class="vz-gone">${t('No files yet.')}</p>`); };
    } else if (k.startsWith('app:')) {
      const id = k.slice(4), a = appsOf().find((x) => x.id === id); e.innerHTML = `${top_(k)}<div class="vz-ap"></div>`; const b = e.querySelector('.vz-ap');
      if (a) H.appIn(a, b); else b.innerHTML = `<p class="vz-gone">${t('This app is off or no longer here.')}</p>`;
    } else talk(k, e, T);
    return T;
  }
  function talk(k, e, T) {   // a chat that always stays with the same person, whatever you open elsewhere
    const w = who(k); if (!w) { e.innerHTML = `${top_(k)}<p class="vz-gone">${t('This person is no longer here.')}</p>`; return; }
    const say = esc(t('Write to {name}…', { name: w.e.name })); e.innerHTML = `${top_(k, H.face(w.e, 42, false))}<div class="in vz-msgs"></div><div class="vz-say"><textarea rows="1" placeholder="${say}" aria-label="${say}"></textarea><button type="button" class="btn btn-primary" data-send>${t('Send')}</button></div>`;
    const ta = e.querySelector('textarea'), b = e.querySelector('[data-send]'), box = e.querySelector('.in'); let sig = null;
    T.load = async () => {
      const x = who(k); if (!x) return; e.querySelector('[data-sub]').textContent = x.e.working ? t('At work') : x.u.name; const m = (await req(x.o, `/api/messages?employee=${x.e.id}`)).slice(-30), s = m.map((y) => y.id).join(); if (s === sig) return; const low = sig === null || box.scrollHeight - box.scrollTop - box.clientHeight < 80; sig = s;
      box.innerHTML = X.lines(m) || `<p class="vz-gone">${t('No messages with {name}.', { name: esc(x.e.name) })}</p>`; if (low) box.scrollTop = box.scrollHeight;
    };
    const send = async () => { const text = ta.value.trim(); if (!text || b.disabled) return; b.disabled = true; try { await req(w.o, '/api/send', 'POST', { to: w.e.name, text }); ta.value = ''; ta.style.height = ''; await T.load(); box.scrollTop = box.scrollHeight; } catch (er) { fail(er); } b.disabled = false; ta.focus({ preventScroll: true }); };
    b.onclick = send; ta.onkeydown = (ev) => { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); send(); } }; ta.oninput = () => { ta.style.height = ''; ta.style.height = `${Math.min(120, ta.scrollHeight + 2)}px`; };
  }
  const load = (T) => { if (T.draw) T.draw(); if (!T.load || T.ing) { if (T.ing) T.more = true; return; } T.ing = true; T.load().catch((e) => console.error(e)).finally(() => { T.ing = false; if (T.more) { T.more = false; soon(); } }); };
  let tm = 0; const soon = () => { if (on && !tm) tm = setTimeout(() => { tm = 0; if (on) tiles.forEach(load); }, 1000); };

  // ── from one composition to another: only what changes is built or taken down ──
  function sync() {
    const want = new Set(keys());
    for (const [k, T] of tiles) if (!want.has(k)) { tiles.delete(k); if (T.back) T.back(); T.els.forEach((e) => { if (T.own) e.remove(); else { e.classList.remove('vz-t', 'vz-hid', 'vz-act', 'vz-low'); ['--tx', '--ty', '--tw', '--th', 'transform', 'transition'].forEach((n) => e.style.removeProperty(n)); } }); }
    H.free({ folders: want.has('folders'), apps: want.has('apps') });
    for (const k of want) if (!tiles.has(k)) { const T = make(k); T.els.forEach((e) => e.classList.add('vz-t')); tiles.set(k, T); load(T); }
    if (!want.has(act)) act = want.has('chat') ? 'chat' : [...want][0] || ''; if (!want.has(zoom)) zoom = ''; pos = colOf(act); easeEnd = 0;
  }
  function enter() {
    if (on) return; X.leaveDefault(); on = true; body.classList.add('vz-my'); app.style.transition = 'none'; app.style.transform = 'none'; const r = app.getBoundingClientRect(); app.__ox = r.left; app.__oy = r.top; app.style.transform = 'translate(0px,0px)';
  }
  function show(c, was) { const b = was || (on ? seen() : X.rects()); enter(); cols = c; sync(); lay(); glide(b); X.marks(); }
  function leave() {   // back to the default one
    if (!on) return; if (ed) shut(); const b = seen(); cols = []; sync(); zoom = act = ''; on = false; clearTimeout(calmT); body.classList.remove('vz-move'); X.sky(''); H.free(null); body.classList.remove('vz-my'); app.style.transform = app.style.transition = ''; X.toDefault(b);
  }
  const keep = (id) => { cur = id; try { localStorage.setItem('vision-mine', id || ''); } catch {} draw(); };
  function go(id) { const v = list.find((x) => x.id === id); if (ed || (v ? on && cur === id : !on)) return; X.hush(); zoom = ''; keep(v ? id : null); if (v) { act = ''; show(copy(v.cols)); } else leave(); }
  function draw() {
    pill.innerHTML = `<div>${[{ id: '', name: t('Default') }, ...list].map((v, i) => `<button type="button" data-v="${v.id}" aria-pressed="${(cur || '') === v.id}"${i < 9 ? ` title="${esc(t('Key {n}', { n: i + 1 }))}"` : ''}>${esc(v.name)}</button>`).join('')}</div>${cur ? `<button type="button" class="ic" data-v="edit" title="${t('Change this Vision')}" aria-label="${t('Change this Vision')}">${I('pencil-simple')}</button>` : ''}<button type="button" class="${list.length ? 'ic' : ''}" data-v="new" title="${t('New Vision')}" aria-label="${t('New Vision')}">${I('plus')}${list.length ? '' : ` ${t('New Vision')}`}</button>`;
    const a = pill.querySelector('[aria-pressed=true]'); if (a) a.parentNode.scrollLeft = a.offsetLeft - a.parentNode.offsetLeft - 40;
  }
  pill.onclick = (ev) => { const b = ev.target.closest('[data-v]'); if (!b) return; const v = b.dataset.v; if (v === 'new') edit(null); else if (v === 'edit') edit(list.find((x) => x.id === cur)); else go(v); };

  // ── making one: the fan of every panel around the room ──
  async function edit(v) {
    if (ed) return; X.hush(); zoom = ''; await H.appsLoad(); home = on ? cur : null; const was = on ? seen() : X.rects(); enter();
    ed = { id: v ? v.id : '', s: 1, el: mk('div', 'vz-ed') }; const el = ed.el; body.classList.add('vz-ed'); app.style.transition = calm.matches ? 'none' : `transform .6s ${EASE}`;
    const here = H.here(), ppl = X.offs().slice().sort((a, b) => (b.id === here) - (a.id === here)).flatMap((o) => (o.team || []).filter((e) => e.active).map((e) => `talk:${o.id}/${e.id}`)), ap = appsOf().map((a) => `app:${a.id}`);
    const card = (k) => { const [ic, n, s] = info(k), w = k.startsWith('talk:') && who(k); return `<button type="button" class="card" data-k="${esc(k)}">${w ? H.face(w.e, 36, false) : `<span class="vz-ic">${I(ic)}</span>`}<div><b>${esc(n)}</b><span class="s">${esc(s)}</span></div></button>`; };
    el.innerHTML = `<div class="room"><p>${t('Empty, all yours. Drag here the panels you want.')}</p></div><div class="fan l"><div><h3>${t('Panels')}</h3>${Object.keys(KINDS).map(card).join('')}</div></div><div class="fan r"><div>${ap.length ? `<h3>${t('Your apps')}</h3>${ap.map(card).join('')}` : ''}<h3>${t('Chat with one person')}</h3>${ppl.map(card).join('')}</div></div><div data-bx></div><div class="land" hidden></div><p class="tip"></p>
      <footer><input maxlength="40" placeholder="${esc(t('Name, for example: Morning'))}" aria-label="${esc(t('Name'))}" value="${esc(v ? v.name : '')}">${v ? `<button type="button" class="btn btn-ghost" data-x="del">${t('Delete')}</button>` : ''}<button type="button" class="btn btn-secondary" data-x="no">${t('Cancel')}</button><button type="button" class="btn btn-primary" data-x="ok">${t('Save')}</button></footer>`;
    body.append(el); el.onpointerdown = down; el.onclick = press; el.onkeydown = (ev) => { if (ev.key === 'Enter' && ev.target.matches('input')) { ev.preventDefault(); save(); } };
    el.ondragstart = (ev) => ev.preventDefault(); show(v ? copy(v.cols) : [], was); boom();
  }
  function scale() {   // the room gets smaller to leave space for the fan
    const W = innerWidth, Hh = innerHeight, side = Math.max(216, Math.min(320, W * .2)), s = Math.min((W - 2 * side - 64) / W, (Hh - 160) / Hh), x = (W - W * s) / 2, y = Math.max(14, (Hh - 110 - (Hh - 60) * s) / 2); Object.assign(ed, { s, x, y });
    app.style.transform = `translate(${(x + app.__ox * (s - 1)).toFixed(1)}px,${(y + app.__oy * (s - 1)).toFixed(1)}px) scale(${s.toFixed(4)})`; ed.el.querySelectorAll('.fan').forEach((f) => { f.style.width = `${side}px`; f.style[f.matches('.l') ? 'left' : 'right'] = '18px'; });
  }
  const px = (b) => `left:${(ed.x + b.x * ed.s).toFixed(1)}px;top:${(ed.y + b.y * ed.s).toFixed(1)}px;width:${(b.w * ed.s).toFixed(1)}px;height:${(b.h * ed.s).toFixed(1)}px`;
  function edit_() {   // what you can grab: the panels, and the bars between them
    const R = room(), l = boxes(cols), used = new Set(keys()), full = used.size >= MAXT, rm = ed.el.querySelector('.room'); rm.style.cssText = px({ x: R.x - 12, y: R.y - 12, w: R.w + 24, h: R.h + 24 }); rm.classList.toggle('none', !l.length);
    const bars = l.flatMap((b) => [...(b.ii ? [`<div class="bar h" data-bar="h" data-c="${b.ci}" data-i="${b.ii}" style="${px({ x: b.x, y: b.y - GAP, w: b.w, h: GAP })}"></div>`] : []), ...(b.ci && !b.ii ? [`<div class="bar v" data-bar="v" data-c="${b.ci}" style="${px({ x: b.x - GAP, y: R.y, w: GAP, h: R.h })}"></div>`] : [])]);
    ed.el.querySelector('[data-bx]').innerHTML = l.map((b) => `<div class="box" data-k="${esc(b.k)}" style="${px(b)}"><span>${I(info(b.k)[0])}${esc(info(b.k)[1])}</span><button type="button" data-rm="${esc(b.k)}" title="${t('Take it out')}" aria-label="${esc(`${t('Take it out')}: ${info(b.k)[1]}`)}">${I('x')}</button></div>`).join('') + bars.join('');
    ed.el.querySelectorAll('.card').forEach((c) => { c.disabled = used.has(c.dataset.k) || full; });
    const tip = ed.el.querySelector('.tip'); tip.style.top = `${ed.y + (R.y + R.h + 16) * ed.s + 6}px`; tip.textContent = full ? t('Six panels: this is the most that stays easy to read.') : l.length ? t('Drag to move, pull the bars to resize.') : '';
  }
  function boom() {   // everything bursts out of the middle
    if (calm.matches) return; const me = ed, cx = innerWidth / 2, cy = innerHeight * .44, L = [...ed.el.querySelectorAll('.card,.fan h3')].map((c) => [c, c.getBoundingClientRect()]).filter(([, r]) => r.top < innerHeight - 100); ed.el.classList.add('boom');
    L.forEach(([c, r], i) => c.animate([{ transform: `translate(${(cx - r.left - r.width / 2).toFixed(0)}px,${(cy - r.top - r.height / 2).toFixed(0)}px) scale(.18) rotate(${(i % 2 ? 1 : -1) * (14 + i % 5 * 6)}deg)`, opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], { duration: 760, delay: 90 + (i % 12) * 26, easing: 'cubic-bezier(.16,1.08,.3,1)', fill: 'backwards' }));
    ed.el.querySelector('footer').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 300, fill: 'backwards' }); setTimeout(() => me.el.classList.remove('boom'), 1250);
  }
  function place(k, x, y) {   // where a panel let go at this point would stand: at the side of a column, or above / below a panel
    const R = room(), rx = (x - ed.x) / ed.s, ry = (y - ed.y) / ed.s; if (rx < R.x - 30 || rx > R.x + R.w + 30 || ry < R.y - 30 || ry > R.y + R.h + 30) return null;
    const c = copy(cols), w = info(k)[3], it = { k, h: 1 }; if (!c.length) return [{ w, items: [it] }];
    const l = boxes(c), cs = c.map((_, i) => l.find((b) => b.ci === i)), ci = cs.reduce((a, b, i) => { const d = (z) => Math.max(z.x - rx, rx - z.x - z.w, 0); return d(b) < d(cs[a]) ? i : a; }, 0), f = (rx - cs[ci].x) / cs[ci].w;
    if (c.length < MAXC && (f < .25 || f > .75 || c[ci].items.length > 2)) { const old = c.reduce((a, z) => a + z.w, 0) / c.reduce((a, z) => a + info(z.items[0].k)[3], 0); c.splice(ci + (f > .5 ? 1 : 0), 0, { w: w * old, items: [it] }); return c; }
    if (c[ci].items.length > 2) return null; const rows = l.filter((b) => b.ci === ci), i = rows.filter((b) => ry > b.y + b.h / 2).length; it.h = c[ci].items.reduce((a, z) => a + z.h, 0) / c[ci].items.length; c[ci].items.splice(i, 0, it); return c;
  }
  const without = (k) => cols.map((c) => ({ ...c, items: c.items.filter((y) => y.k !== k) })).filter((c) => c.items.length);
  function change(c) { const was = seen(); cols = c; sync(); lay(); glide(was); }
  function add(k) {   // pressed instead of dragged: it goes where there is room
    if (keys().includes(k) || keys().length >= MAXT) return; const c = copy(cols); if (c.length < 3) c.push({ w: info(k)[3], items: [{ k, h: 1 }] }); else c.reduce((a, b) => (b.items.length < a.items.length ? b : a)).items.push({ k, h: 1 }); change(c);
  }
  let moved = false;
  function down(ev) {
    moved = false; if (ev.button || ev.target.closest('[data-rm],footer')) return; const bar = ev.target.closest('.bar'), src = ev.target.closest('.card:not(:disabled),.box'); if (!bar && !src) return; ev.preventDefault(); const sx = ev.clientX, sy = ev.clientY, me = ed;
    let raf = 0, last = ev; const on_ = (mv, up) => { const m = (e) => { last = e; if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (ed === me) mv(last); }); }, u = (e) => { removeEventListener('pointermove', m); removeEventListener('pointerup', u); removeEventListener('pointercancel', u); cancelAnimationFrame(raf); if (ed !== me) return; if (raf && e.type === 'pointerup') mv(e); up(e); }; addEventListener('pointermove', m); addEventListener('pointerup', u); addEventListener('pointercancel', u); };
    if (bar) { const ci = Number(bar.dataset.c), i = Number(bar.dataset.i), c0 = copy(cols), l = boxes(c0), v = bar.dataset.bar === 'v', at = (a, b) => l.find((z) => z.ci === a && z.ii === b), A = v ? at(ci - 1, 0) : at(ci, i - 1), B = v ? at(ci, 0) : at(ci, i), sz = v ? 'w' : 'h', tot = A[sz] + B[sz], min = Math.min(v ? 240 : 150, tot / 2);
      const pair = v ? [c0[ci - 1], c0[ci]] : [c0[ci].items[i - 1], c0[ci].items[i]], sum = pair[0][sz] + pair[1][sz];
      return on_((e) => { moved = true; const d = ((v ? e.clientX - sx : e.clientY - sy)) / ed.s, a = Math.max(min, Math.min(tot - min, A[sz] + d)) / tot, n = v ? [cols[ci - 1], cols[ci]] : [cols[ci].items[i - 1], cols[ci].items[i]]; n[0][sz] = sum * a; n[1][sz] = sum * (1 - a); lay(); }, () => {}); }
    const k = src.dataset.k, land = ed.el.querySelector('.land'); let fly = null, next = null;
    on_((e) => {
      if (!fly) { if (Math.hypot(e.clientX - sx, e.clientY - sy) < 6) return; moved = true; fly = ed.el.querySelector(`.card[data-k="${CSS_(k)}"]`); fly = fly ? fly.cloneNode(true) : mk('div', '', 'card', `<b>${esc(info(k)[1])}</b>`); fly.disabled = false; fly.classList.add('fly'); ed.el.append(fly); if (src.matches('.box')) change(without(k)); }
      fly.style.transform = `translate(${e.clientX - 115}px,${e.clientY - 28}px) rotate(-2deg)`; next = place(k, e.clientX, e.clientY); land.hidden = !next; if (next) land.style.cssText = px(boxes(next).find((b) => b.k === k));
    }, (e) => { if (fly) fly.remove(); land.hidden = true; if (fly && next && e.type === 'pointerup') { const was = seen(); was.set(k, { left: e.clientX - 100, top: e.clientY - 30, width: 200, height: 60 }); cols = next; sync(); lay(); glide(was); } });
  }
  const CSS_ = (s) => CSS.escape ? CSS.escape(s) : s;
  function press(ev) {
    if (moved) { moved = false; return; } const r = ev.target.closest('[data-rm]'), c = ev.target.closest('.card'), x = ev.target.closest('[data-x]'); if (r) return change(without(r.dataset.rm)); if (c) return add(c.dataset.k); if (!x) return;
    if (x.dataset.x === 'ok') save(); else if (x.dataset.x === 'no') cancel(); else if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = t('Delete it for good?'); } else drop(x);
  }
  const store = async (l) => { list = (await req('', '/api/visions', 'PUT', { list: l })).list; };
  async function save() {
    const i = ed.el.querySelector('input'), b = ed.el.querySelector('[data-x=ok]'), name = i.value.trim(); if (b.disabled) return; if (!cols.length) return H.toast(t('Drag in at least one panel.'), 'error'); if (!name) { i.focus(); return H.toast(t('Give it a name.'), 'error'); }
    const id = ed.id || `v${Date.now().toString(36)}`, v = { id, name, cols: copy(cols) }; b.disabled = true; try { await store(ed.id ? list.map((x) => (x.id === id ? v : x)) : [...list, v]); } catch (e) { b.disabled = false; return fail(e); }
    shut(); keep(id); ease(700); lay();
  }
  async function drop(b) { const id = ed.id; b.disabled = true; try { await store(list.filter((x) => x.id !== id)); } catch (e) { b.disabled = false; return fail(e); } shut(); keep(null); leave(); }
  function cancel() { const v = list.find((x) => x.id === home); shut(); if (v) { keep(v.id); show(copy(v.cols)); } else { keep(null); leave(); } }
  function shut() { const e = ed.el; ed = null; body.classList.remove('vz-ed'); app.style.transform = 'translate(0px,0px)'; e.style.pointerEvents = 'none'; if (calm.matches) e.remove(); else e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished.then(() => e.remove(), () => e.remove()); setTimeout(() => { if (on && !ed) app.style.transition = 'none'; }, 650); }

  const order = () => boxes(cols).map((b) => b.k);
  return {
    pill, has, go, soon, leave, lay, cancel, get on() { return on; }, get editing() { return !!ed; }, get saved() { return !!list.find((x) => x.id === cur); },
    async start() { try { list = (await req('', '/api/visions')).list || []; } catch { list = []; } let id = ''; try { id = localStorage.getItem('vision-mine') || ''; } catch {} cur = list.some((x) => x.id === id) ? id : null; draw(); },
    begin() { const v = list.find((x) => x.id === cur); if (v) show(copy(v.cols), new Map()); },
    pane: () => face_(act), touch(x) { const k = [...tiles.keys()].find((y) => els(y).some((e) => e.contains(x))); if (k && k !== act) { act = k; lay(); addEventListener('pointerup', () => setTimeout(() => { if (on && !ed && act === k) face(); }, 0), { once: true }); } return !!k; },   // it turns to you once the press is over: nothing moves under your finger
    step(d) { const l = order(); if (!l.length) return; act = l[(l.indexOf(act) + d + l.length) % l.length]; if (zoom) zoom = act; face(); },
    slide, rest, get pos() { return pos; },
    pulse(k) { const e = face_(k); act = k; if (zoom && zoom !== k) zoom = ''; face(false); if (e && !calm.matches) e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.015)', offset: .35 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out', composite: 'add' }); const x = k.startsWith('talk:') && e.querySelector('textarea'); if (x) x.focus({ preventScroll: true }); },
    wide() { if (!act) return; const was = seen(); zoom = zoom ? '' : act; pos = colOf(act); easeEnd = 0; lay(); glide(was); }, get zoomed() { return !!zoom; },
    digit(n) { const v = [{ id: '' }, ...list][n - 1]; if (v) go(v.id); return !!v; },
  };
}
