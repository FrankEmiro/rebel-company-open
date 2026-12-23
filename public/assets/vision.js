// Vision: the same dashboard, lifted off the screen and bent around you. Nothing is redrawn: the real list, chat and board become glass panels on a curved wall,
// so everything keeps working. Two more panels stand further out: who is working right now, and what waits for you.
// Kept light on purpose: no live blur, only transform and opacity move, and the canvas draws only while a message is flying.
const CSS = `
#vz-sky{position:fixed;inset:0;z-index:0;overflow:hidden;opacity:0;transition:opacity 1.1s ease;pointer-events:none;background:
 radial-gradient(60% 46% at 50% 34%,color-mix(in srgb,var(--accent) 26%,transparent),transparent 72%),linear-gradient(color-mix(in srgb,var(--accent) 16%,#060a14),color-mix(in srgb,var(--accent) 20%,#0d1524) 58%,color-mix(in srgb,var(--accent) 34%,#16233b) 80%,#080d18)}
[data-theme=light] #vz-sky{background:radial-gradient(58% 44% at 50% 30%,#fff,transparent 74%),linear-gradient(color-mix(in srgb,var(--accent) 12%,#c3dcf5),color-mix(in srgb,var(--accent) 5%,#e8f3fd) 56%,#fff 79%,color-mix(in srgb,var(--accent) 10%,#cfe2f5))}
#vz-sky i{position:absolute;display:block}
#vz-sky .st{inset:-10% -30%;opacity:.8;background:radial-gradient(1.2px 1.2px at 12% 18%,#fff,transparent),radial-gradient(1px 1px at 31% 44%,#fff,transparent),radial-gradient(1.4px 1.4px at 47% 9%,#fff,transparent),radial-gradient(1px 1px at 63% 29%,#fff,transparent),radial-gradient(1.3px 1.3px at 78% 14%,#fff,transparent),radial-gradient(1px 1px at 91% 51%,#fff,transparent),radial-gradient(1px 1px at 6% 62%,#fff,transparent);background-size:420px 340px}
[data-theme=light] #vz-sky .st{opacity:.7;background:radial-gradient(38% 9% at 22% 62%,#fff,transparent),radial-gradient(30% 7% at 74% 57%,#fff,transparent),radial-gradient(22% 6% at 50% 70%,#fff,transparent)}
#vz-sky .fl{left:50%;top:80%;width:240vw;height:120vw;margin-left:-120vw;border-radius:50%;background:radial-gradient(50% 50% at 50% 0,color-mix(in srgb,var(--accent) 30%,transparent),transparent 40%),linear-gradient(color-mix(in srgb,var(--accent) 22%,#0a1120),#060a14 24%);box-shadow:inset 0 2px 0 color-mix(in srgb,var(--accent) 60%,#fff),0 -20px 80px color-mix(in srgb,var(--accent) 40%,transparent)}
[data-theme=light] #vz-sky .fl{background:linear-gradient(#fff,color-mix(in srgb,var(--accent) 10%,#d5e6f7) 20%);box-shadow:inset 0 2px 0 #fff,0 -14px 70px #fff}
body.vz.vz-in #vz-sky{opacity:1}
body.vz{--glass:color-mix(in srgb,var(--surface) 58%,transparent);--rim:color-mix(in srgb,var(--text) 18%,transparent);--shine:rgba(255,255,255,.1);--lift:0 40px 70px -34px rgba(0,0,0,.6)}
[data-theme=light] body.vz,body.vz[data-theme=light]{--glass:color-mix(in srgb,var(--surface) 46%,transparent);--rim:#fff;--shine:rgba(255,255,255,.75);--lift:0 40px 70px -34px rgba(52,92,140,.45)}
body.vz #officeApp{position:relative;z-index:1;overflow:visible}
body.vz :is(#officeApp,.main,.work,.center){transform-style:preserve-3d;overflow:visible}
body.vz :is(.sidebar,.board,.sidebar-logo,.navsec,.sidebar-agents,.sidebar-user,.topbar-title,.topbar-side){transition:background-color .9s,border-radius .9s,box-shadow .9s}
body.vz .center::before{content:'';position:absolute;inset:0 0 calc(var(--vz-comp,100px) - 2px) 0;border-radius:24px;background:linear-gradient(var(--shine),transparent 170px),var(--glass);box-shadow:inset 0 0 0 1px var(--rim),var(--lift);opacity:0;transform:translateZ(-1px);transition:opacity .9s .3s;pointer-events:none}
body.vz-in .center::before{opacity:1}
body.vz .center{position:relative}
body.vz-in :is(.board,.vz-far){background:linear-gradient(var(--shine),transparent 170px),var(--glass);box-shadow:inset 0 0 0 1px var(--rim),var(--lift);border-color:transparent;border-radius:24px}
body.vz-in .sidebar{background:none;box-shadow:none;border-color:transparent}
body.vz-in :is(.sidebar-logo,.navsec,.sidebar-agents,.sidebar-user,.topbar-title,.topbar-side){background:linear-gradient(var(--shine),transparent 90px),var(--glass);border-color:transparent;box-shadow:inset 0 0 0 1px var(--rim),var(--lift)}
body.vz-in .topbar{background:none;box-shadow:none;border-color:transparent}
body.vz-in .board{overflow:hidden}
body.vz-in .board>:is(.board-h,.scroll,.bsum){background:none;box-shadow:none;border-color:transparent}
body.vz-in .board>.addtask{background:color-mix(in srgb,var(--surface) 40%,transparent);box-shadow:inset 0 1px 0 var(--rim);border-radius:0}
body.vz-in .tabs{background:color-mix(in srgb,var(--surface) 40%,transparent);box-shadow:none;border-color:transparent}
body.vz-in :is(#overview,#overview .hub-body){background:none}
body.vz-in .comp .in{background:linear-gradient(var(--shine),transparent),color-mix(in srgb,var(--surface) 78%,transparent);box-shadow:inset 0 0 0 1px var(--rim),0 0 0 6px color-mix(in srgb,var(--surface) 26%,transparent),var(--lift)}
.vz-far{position:absolute;left:0;top:0;display:flex;flex-direction:column;overflow:hidden;color:var(--text);font-size:13.5px}
.vz-far header{padding:18px 18px 8px}.vz-far h2{font-size:17px;font-weight:650;letter-spacing:-.01em}.vz-far header p,.vz-far .s{color:var(--muted);font-size:12.5px}
.vz-far .in{flex:1;overflow:auto;padding:4px 10px 16px;overscroll-behavior:contain}
.vz-far h3{font-size:12.5px;font-weight:600;color:var(--muted);margin:16px 8px 6px}
.vz-row{display:flex;gap:11px;align-items:center;width:100%;padding:9px 8px;border:0;border-radius:13px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.vz-row:hover{background:color-mix(in srgb,var(--accent) 14%,transparent)}
.vz-row>div:last-child{min-width:0;flex:1}.vz-row b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vz-row .s{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.vz-dot{width:10px;height:10px;border-radius:50%;background:var(--c,var(--muted));flex:none;margin:0 6px}.vz-row.off{opacity:.55}
.vz-row.busy .s{color:var(--text)}
.vz-card{padding:4px 8px 10px;transition:transform .5s var(--ease),opacity .35s}.vz-card.go{transform:translateX(60%);opacity:0}
.vz-card .prop{margin:0;border:0;background:none;padding:0;box-shadow:none}.vz-card .prop h4{flex-wrap:wrap}.vz-card .prop :is(.pmin,[data-pall]){display:none}
.vz-card .acts{display:flex;gap:8px;margin-top:14px}.vz-card .acts button{min-height:44px;border-radius:22px;padding:0 16px;justify-content:center}
.vz-card .hold{flex:1;position:relative;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}.vz-card .hold i{position:absolute;inset:0;background:var(--success);transform:scaleX(0);transform-origin:0 0;transition:transform .25s}.vz-card .hold.dn i{transform:scaleX(1);transition:transform .8s linear}.vz-card .hold span{position:relative}
.vz-link{border:0;background:none;color:var(--accent);font:inherit;padding:8px;cursor:pointer}
#vz-orb{position:absolute;left:0;top:0;width:54px;height:54px;border-radius:50%;border:0;padding:0;cursor:pointer;z-index:40;background:radial-gradient(circle at 34% 26%,#fff,rgba(255,255,255,.25) 30%,transparent 55%),radial-gradient(circle,color-mix(in srgb,var(--accent) 55%,#fff),var(--accent) 70%);box-shadow:0 0 0 1px rgba(255,255,255,.6),0 0 0 9px color-mix(in srgb,var(--accent) 18%,transparent),0 0 44px 8px color-mix(in srgb,var(--accent) 55%,transparent)}
#vz-orb .face{position:absolute!important;left:7px;top:7px}
#vz-dock{position:fixed;left:50%;bottom:10px;z-index:50;transform:translate(-50%,70px);transition:transform .8s .5s var(--ease);display:flex;gap:4px;align-items:center;padding:4px;border-radius:22px;color:var(--text);background:linear-gradient(var(--shine),transparent),color-mix(in srgb,var(--surface) 82%,transparent);box-shadow:inset 0 0 0 1px var(--rim),var(--lift)}
body.vz-in #vz-dock{transform:translate(-50%,0)}
#vz-dock button{height:32px;min-width:32px;padding:0 9px;border:0;border-radius:16px;background:none;color:inherit;font:inherit;font-size:13px;cursor:pointer;display:inline-flex;gap:7px;align-items:center;justify-content:center}#vz-dock button:hover{background:color-mix(in srgb,var(--accent) 16%,transparent)}
#vz-dock button[aria-current=true]{background:var(--accent);color:var(--on-accent,#fff)}#vz-dock em{font-style:normal;font-weight:700;min-width:17px;height:17px;border-radius:9px;padding:0 5px;font-size:11px;line-height:17px;background:var(--warning);color:#1b1204}#vz-dock em[hidden]{display:none}
#vz-beam{position:fixed;inset:0;z-index:49;pointer-events:none}
body.vz-turn{cursor:grabbing;user-select:none;-webkit-user-select:none}
#btnVision[aria-pressed=true]{color:var(--accent)}
@media(max-width:1100px){#btnVision,#b3bar [data-vw=vision]{display:none!important}}

body.vz #projScreen::-webkit-scrollbar-corner,body.vz .scroll::-webkit-scrollbar-corner{background:transparent}
body.vz-in #projScreen{border-radius:26px;background:color-mix(in srgb,var(--surface) 46%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--text) 14%,transparent)}
`;
const P = 1250, GAP = 20, STOPS = [-42, -25, 0, 25, 42];   // distance of the eye, space between the panels, where the look rests (degrees, set by plan)

export function createVision(H) {
  const { t, esc } = H, mk = (tag, id, cls, html = '') => { const e = document.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; e.innerHTML = html; return e; };
  if (!document.getElementById('vz-css')) { const s = mk('style', 'vz-css'); s.textContent = CSS; document.head.appendChild(s); }
  const I = (n) => `<i class="ph-bold ph-${n}" aria-hidden="true"></i>`, body = document.body, app = document.getElementById('officeApp'), $ = (s) => app.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const sky = mk('div', 'vz-sky', '', '<i class="st"></i><i class="fl"></i>'), cv = mk('canvas', 'vz-beam'), g = cv.getContext('2d');
  const now = mk('section', 'vz-now', 'vz-far'), you = mk('section', 'vz-you', 'vz-far'), orb = mk('button', 'vz-orb');
  now.setAttribute('aria-label', t('Right now')); you.setAttribute('aria-label', t('For you')); orb.type = 'button';
  const dock = mk('nav', 'vz-dock', '', `<button data-s="0">${I('pulse')}<span>${t('Right now')}</span></button><button data-s="1" title="${t('List')}" aria-label="${t('List')}">${I('list')}</button><button data-s="2">${I('chat-circle')}<span>${t('Center')}</span></button><button data-s="3" title="${t('Task board')}" aria-label="${t('Task board')}">${I('chalkboard')}</button><button data-s="4">${I('hand-palm')}<span>${t('For you')}</span><em hidden></em></button><button data-a="full" title="${t('Full screen')}" aria-label="${t('Full screen')}">${I('arrows-out')}</button><button data-a="exit" title="${t('Back to the normal view')}" aria-label="${t('Back to the normal view')}">${I('x')}</button>`);
  dock.setAttribute('aria-label', t('Look around'));
  let on = false, busy = 0, yaw = 0, want = 0, W = 0, Hh = 0, ro = null;

  // ── the wall: each panel is hinged to the one before it ──
  const vis = (e) => !!e && e.offsetWidth > 0;
  function box(e) { let x = 0, y = 0, n = e; while (n && n !== app) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: e.offsetWidth, h: e.offsetHeight }; }
  const FLAT = 'translate3d(0px,0px,0px) rotateX(0deg) rotateY(0deg) scale(1)';
  const T = (x, y, z, rx, ry, k = 1) => `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${k.toFixed(3)})`;
  const scene = (a, x, y, z) => `perspective(${P}px) translate3d(0px,0px,${P}px) rotateY(${a.toFixed(2)}deg) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${(z - P).toFixed(1)}px)`;
  let shift = { x: 0, y: 0, z: 0 };
  function plan() {   // where everything stands, from the flat layout
    const mid = [$('.center'), $('#projScreen')].find(vis), out = []; if (!mid) return out;
    const c = box(mid), side = $('.sidebar'), board = $('.board'), bar = $('.topbar'), comp = $('.comp'), fh = Math.min(c.h, 620);
    for (const f of [now, you]) { f.style.width = '330px'; f.style.height = `${fh}px`; f.style.top = `${c.y + (c.h - fh) / 2}px`; }
    const depth = Math.max(190, (c.w - 760) * .6);
    shift = { x: W / 2 - (c.x + c.w / 2), y: Hh / 2 - (c.y - 36 + c.h / 2) - 2, z: -depth };
    const wall = (list, s) => {   // s: 1 to the right, -1 to the left. The list runs the full height: a little smaller, so its top clears the bar
      let px = s > 0 ? c.x + c.w + GAP : c.x - GAP, pz = 0, a = 34;
      for (const e of list) { const i = list.indexOf(e); if (!vis(e)) { STOPS[2 + s * (i + 1)] = STOPS[2 + s * i]; continue; } const b = box(e), r = a * Math.PI / 180, x0 = s > 0 ? b.x : b.x + b.w, k = e === side ? 1 - 74 / b.h : 1; b.w *= k; e.style.transformOrigin = `${s > 0 ? 0 : 100}% ${k < 1 ? 100 : 50}%`; out.push([e, T(px - x0, 0, pz, 0, -s * a, k)]); STOPS[2 + s * (i + 1)] = Math.atan2(px + s * b.w / 2 * Math.cos(r) - c.x - c.w / 2, P + depth - pz - b.w / 2 * Math.sin(r)) * 180 / Math.PI * (i ? .94 : .8); px += s * (b.w + GAP) * Math.cos(r); pz += (b.w + GAP) * Math.sin(r); a += 31; }
    };
    wall([side, now], -1); wall([board, you], 1);
    if (vis(bar)) { const b = box(bar); bar.style.transformOrigin = '50% 100%'; out.push([bar, T(c.x + c.w / 2 - b.x - b.w / 2, -12, 34, -14, 0)]); }
    $('.center').style.setProperty('--vz-comp', vis(comp) ? `${comp.offsetHeight}px` : '14px');
    if (vis(comp)) { comp.style.transformOrigin = '50% 0'; out.push([comp, T(0, 6, 8, 24, 0)]); }
    orb.style.transformOrigin = '50% 50%'; out.push([orb, T(c.x + c.w / 2 - 27, c.y - 64 - 41, 40, 0, 0)]);
    return out;
  }
  const look = () => { app.style.transform = scene(yaw, shift.x, shift.y, shift.z); sky.firstChild.style.transform = `translateX(${(-yaw * 7).toFixed(1)}px)`; sky.lastChild.style.transform = `translateX(${(-yaw * 11).toFixed(1)}px)`; };
  function place() { if (!on || busy) return; for (const [e, m] of plan()) e.style.transform = m; look(); }
  let mv = 0;
  const moving = (ms) => { body.classList.add('vz-move'); clearTimeout(mv); mv = setTimeout(() => body.classList.remove('vz-move'), ms); };
  function turn(v, ms = 750) {   // the browser glides there by itself, off the main thread: smooth even while the page is busy
    want = yaw = Math.max(STOPS[0] - 3, Math.min(STOPS[4] + 3, v)); marks(); if (busy) return; moving(ms + 80);
    const tr = calm.matches ? 'none' : `transform ${ms}ms ${ms > 300 ? 'cubic-bezier(.25,.9,.25,1)' : 'ease-out'}`; [app, sky.firstChild, sky.lastChild].forEach((e) => { e.style.transition = tr; }); look();
  }
  const at = () => STOPS.reduce((b, s, i) => (Math.abs(s - want) < Math.abs(STOPS[b] - want) ? i : b), 0);
  const toStop = (i) => turn(STOPS[Math.max(0, Math.min(4, i))]), stop = at;   // positive: looking right
  function marks() { const s = stop(); dock.querySelectorAll('[data-s]').forEach((b) => b.setAttribute('aria-current', Number(b.dataset.s) === s)); }

  // ── from flat to round, and back ──
  function morph(open) {
    const parts = plan(), D = calm.matches ? 1 : open ? 1700 : 950; moving(D + 300); const end = scene(0, shift.x, shift.y, shift.z), flat = scene(0, 0, 0, 0), E = 'cubic-bezier(.3,0,.1,1)', jobs = [];
    const run = (e, k, o) => { const a = e.animate(k, { duration: D, easing: E, fill: 'both', ...o }); jobs.push(a); return a; };
    const from = app.style.transform || flat;
    run(app, open ? [{ transform: flat }, { transform: scene(0, shift.x * .5, shift.y * .5, shift.z - 230), offset: .42 }, { transform: end }] : [{ transform: from }, { transform: scene(yaw * .3, shift.x * .5, shift.y * .5, shift.z - 120), offset: .5 }, { transform: flat }]);
    for (const [e, m] of parts) {
      const far = e === now || e === you || e === orb, big = far ? .14 : e.matches('.comp,.topbar') ? .1 : 0;
      if (far) { const start = e === orb ? m.replace(/,40\.0px\)/, ',-700px)') : m.replace(/rotateY\([^)]*\)/, 'rotateY(0deg)').replace(/,([\d.-]+)px\) rotateX/, ',-900px) rotateX'); run(e, open ? [{ transform: start, opacity: 0 }, { transform: start, opacity: 0, offset: .28 + big }, { transform: m, opacity: 1 }] : [{ transform: m, opacity: 1 }, { transform: start, opacity: 0, offset: .7 }, { transform: start, opacity: 0 }]); }
      else run(e, open ? [{ transform: FLAT }, { transform: FLAT, offset: .16 + big }, { transform: m }] : [{ transform: m }, { transform: FLAT, offset: .86 }, { transform: FLAT }]);
    }
    return Promise.all(jobs.map((a) => a.finished.catch(() => {}))).then(() => { return () => jobs.forEach((a) => a.cancel()); });
  }

  // ── what the two outer panels say ──
  const offs = () => H.offices().filter((o) => !o.remote), off = (id) => offs().find((o) => o.id === id);
  const req = async (o, path, method = 'GET', b) => { const r = await fetch(path, { method, headers: { 'content-type': 'application/json', 'x-office': o }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || t('Error {status}', { status: r.status })); return j; };
  const lead = (o) => { const l = (o && o.team) || []; return (!o.manager_off && l.find((e) => e.admin && e.active)) || l.find((e) => e.active) || null; };
  const plain = (s) => String(s || '').replace(/```[\s\S]*?```/g, ' ').replace(/[*_`#>|]/g, '').replace(/\s+/g, ' ').trim();
  function human(s) {   // the technical activity line in plain words
    s = String(s || '').trim(); const m = s.match(/^([A-Za-z_][\w-]*)(?::\s*|\s+|$)([\s\S]*)$/); if (!m) return plain(s);
    const k = m[1].toLowerCase(), raw = m[2].trim(), f = (raw.split(/\s—\s|\n/)[0].match(/([^\/\\]+)$/) || [])[1] || '', known = /:/.test(s.slice(m[1].length, m[1].length + 1));
    if (k.startsWith('mcp__')) { const n = k.split('__')[1].replace(/^claude_ai_/, '').replace(/[-_]/g, ' '); return t('Uses {x}', { x: n.replace(/^claude in /, '') }); }
    if (!known) return plain(s.split('\n')[0]);
    if (/^(bash|shell|exec|command_execution|run_command|powershell)$/.test(k)) return /office\.js/.test(raw) ? t('Coordinates with the office') : t('Works on the computer');
    if (/^(read|view|view_file)$/.test(k)) return t('Reads {x}', { x: f || t('a file') });
    if (/^(edit|write|multiedit|notebookedit|patch|apply_patch|file_change)$/.test(k)) return t('Writes {x}', { x: f || t('a file') });
    if (/^(grep|glob|list|ls)$/.test(k)) return t('Looks through the files');
    if (/^(websearch|web_search)$/.test(k)) return t('Searches the web');
    if (/^(webfetch|fetch)$/.test(k)) return t('Reads a web page');
    if (/^(task|agent)$/.test(k)) return t('Asks a helper');
    if (/^(todowrite|todoread|taskcreate|taskupdate)$/.test(k)) return t('Updates the plan');
    if (/^(skill|toolsearch)$/.test(k)) return t('Prepares the tools');
    return plain(s);
  }
  const doing = new Map();   // the last thing each person was seen doing
  function drawNow() {
    const l = offs(), w = l.flatMap((o) => (o.team || []).filter((e) => e.working).map((e) => ({ o, e }))), html = `<header><h2>${t('Right now')}</h2><p>${w.length ? t('{n} at work', { n: w.length }) : t('All quiet')}</p></header><div class="in">${w.map(({ o, e }) => `<button class="vz-row busy" data-go="${esc(o.id)}/${e.id}">${H.face(e, 38, false)}<div><b>${esc(e.name)}</b><span class="s">${esc(doing.get(`${o.id}/${e.id}`) || t('Working…'))}</span></div></button>`).join('')}<h3>${t('Offices')}</h3>${l.map((o) => { const s = o.proposals ? t('Waiting for you') : o.working ? t('{n} at work', { n: o.working }) : !o.open ? t('Off') : o.pending ? (o.pending === 1 ? t('1 message to read') : t('{n} messages to read', { n: o.pending })) : t('All quiet'); return `<button class="vz-row${o.open ? '' : ' off'}" data-off="${esc(o.id)}"><span class="vz-dot" style="--c:${esc(o.color || '#8fb4ff')}"></span><div><b>${esc(o.name)}</b><span class="s">${s}</span></div></button>`; }).join('')}</div>`;
    if (now.__h === html) return; now.__h = html; const old = now.querySelector('.in'), y = old ? old.scrollTop : 0; now.innerHTML = html; now.querySelector('.in').scrollTop = y;
    const g0 = l.find((o) => o.company), d = g0 && lead(g0), k = d ? `${d.id}${d.name}${d.avatar}` : ''; if (orb.dataset.k !== k) { orb.dataset.k = k; orb.innerHTML = d ? H.face(d, 40, false) : ''; orb.title = d ? t('Message to {name}', { name: d.name }) : ''; orb.setAttribute('aria-label', orb.title); orb.dataset.go = d ? `${g0.id}/${d.id}` : ''; }
  }
  let props = [], seq = 0, cur = 0, key = '', holding = false;
  const peer = () => H.notifs().filter((x) => !x.read && x.kind === 'decide' && x.type !== 'proposal'), news = () => H.notifs().filter((x) => !x.read && x.kind !== 'decide');
  async function loadYou(force) {
    const my = ++seq, out = [];
    await Promise.all(offs().filter((o) => o.proposals).map(async (o) => { try { const s = await req(o.id, '/api/state'); s.proposals.forEach((p) => out.push({ o, s, p })); } catch {} }));
    if (my !== seq || !on) return; out.sort((a, b) => (a.p.ts < b.p.ts ? -1 : 1)); props = out; drawYou(force);
  }
  function drawYou(force) {
    const n = offs().reduce((a, o) => a + (o.proposals || 0), 0) + peer().length, em = dock.querySelector('em'); em.hidden = !n; em.textContent = n;
    const k = JSON.stringify([props.map((x) => [x.o.id, x.p.id]), cur, H.notifs().filter((x) => !x.read).map((x) => x.id)]); if ((!force && k === key) || holding || (you.contains(document.activeElement) && document.activeElement.matches('input'))) return; key = k;
    if (cur >= props.length) cur = 0; const c = props[cur], nw = news();
    const row = (x) => { const o = off(x.office), e = o && (o.team || []).find((y) => y.id === x.emp); return `<button class="vz-row" data-note="${x.id}">${e ? H.face(e, 38, false) : ''}<div><b>${esc(x.title)}</b><span class="s">${esc(plain(x.body))}</span></div></button>`; };
    you.innerHTML = `<header><h2>${c ? t('Waiting for you') : t('For you')}</h2><p>${c ? `${esc(c.o.name)}${props.length > 1 ? ` · ${t('{i} of {n}', { i: cur + 1, n: props.length })} <button class="vz-link" data-a="later">${t('Next one')}</button>` : ''}` : t('Nothing to decide')}</p></header><div class="in">${c ? `<div class="vz-card">${H.propCard(c.s, c.p)}</div>` : ''}${peer().map(row).join('')}${nw.length ? `<h3>${t('Finished for you')}</h3>${nw.slice(0, 12).map(row).join('')}<button class="vz-link" data-a="readall">${t('Mark all as read')}</button>` : ''}</div>`;
    const ok = you.querySelector('[data-pa=approve]'); if (ok) { ok.classList.add('hold'); ok.innerHTML = `<i></i><span>${t('Hold to approve')}</span>`; hold(ok, () => settle(c, 'approve')); }
    const no = you.querySelector('[data-pa=reject]'); if (no) no.onclick = () => settle(c, 'reject');
  }
  function hold(b, done) {
    let tm = 0; const up = () => { clearTimeout(tm); tm = 0; holding = false; b.classList.remove('dn'); }, dn = () => { if (tm || b.disabled) return; holding = true; b.classList.add('dn'); tm = setTimeout(() => { up(); done(); }, 800); };
    b.onpointerdown = (e) => { if (e.button === 0) dn(); }; b.onpointerup = b.onpointerleave = b.onpointercancel = b.onblur = up; b.oncontextmenu = (e) => e.preventDefault();
    b.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) dn(); } }; b.onkeyup = up;
  }
  async function settle(c, what) {
    const card = you.querySelector('.vz-card'), pp = card.querySelector('input.pp'), body = {};
    if (c.p.kind === 'plan') { body.steps = [...card.querySelectorAll('input[type=checkbox]')].filter((x) => x.checked).map((x) => Number(x.dataset.i)); if (what === 'approve' && !body.steps.length) return H.toast(t('Select at least one step.'), 'error'); }
    if (pp && what === 'approve') { if (!pp.value) { pp.focus(); return H.toast(t('Enter the key passphrase.'), 'error'); } body.passphrase = pp.value; }
    const bs = card.querySelectorAll('button'); bs.forEach((x) => { x.disabled = true; });
    try { await req(c.o.id, `/api/proposals/${c.p.id}/${what}`, 'POST', body); } catch (e) { bs.forEach((x) => { x.disabled = false; }); if (pp) pp.value = ''; return H.toast(e.message, 'error'); }
    body.passphrase = ''; if (pp) pp.value = '';
    card.classList.add('go'); beam(mid(card), mid(orb), what === 'approve' ? '#5fd39a' : '#ff9a8a'); H.toast(what === 'approve' ? t('Approved and applied (takes effect at the next wake-up).') : t('Rejected.'), 'ok');
    setTimeout(async () => { await H.reload(); loadYou(true); }, 420);
  }

  // ── messages in the air: from person to person, through the Director's light when one of them is not on the wall ──
  let beams = [], br = 0; const seen = new Map();
  const mid = (e) => { if (!e) return null; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return r.width && x > -80 && x < W + 80 && y > 0 && y < Hh ? [x, y] : null; };
  const spot = (o, name) => { if (name === 'utente') return mid($('#btnSend')); const u = off(o), e = u && (u.team || []).find((x) => x.name === name); return (e && (mid($(`#emps [data-id="${e.id}"]`)) && H.here() === o ? mid($(`#emps [data-id="${e.id}"]`)) : mid(now.querySelector(`[data-go="${o}/${e.id}"]`)))) || mid(now.querySelector(`[data-off="${o}"]`)) || mid(orb); };
  function beam(a, b, col) { if (!a || !b || document.hidden || calm.matches || beams.length > 11) return; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 30) return; beams.push({ a, b, col, t: performance.now() }); if (!br) br = requestAnimationFrame(fly); }
  function fly(ts) {
    br = 0; g.clearRect(0, 0, W, Hh); beams = beams.filter((b) => ts - b.t < 1700);
    for (const b of beams) {
      const k = Math.max(0, (ts - b.t) / 1700), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), [x1, y1] = b.a, [x2, y2] = b.b, mx = (x1 + x2) / 2, my = Math.min(y1, y2) - 60;
      g.globalAlpha = Math.sin(Math.PI * k) * .5; g.strokeStyle = b.col; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(mx, my, x2, y2); g.stroke();
      for (let j = 11; j >= 0; j--) { const v = e - j * .012; if (v < 0) continue; const u = 1 - v; g.globalAlpha = (1 - j / 12) * (j ? .55 : 1); g.fillStyle = j ? b.col : '#fff'; g.beginPath(); g.arc(u * u * x1 + 2 * u * v * mx + v * v * x2, u * u * y1 + 2 * u * v * my + v * v * y2, j ? 5 - j * .35 : 3.6, 0, 7); g.fill(); }
    }
    g.globalAlpha = 1; if (beams.length) br = requestAnimationFrame(fly);
  }
  let deb = 0;
  const later = () => { clearTimeout(deb); deb = setTimeout(() => { if (on && !busy) drawNow(); }, 400); };
  function event(d) {
    if (!on) return; const o = off(d.office);
    if (d.type === 'employee' && d.activity && o) { const e = (o.team || []).find((x) => x.id === d.id); if (e) { e.working = true; doing.set(`${o.id}/${e.id}`, human(d.activity)); later(); } }
    if (d.type === 'message' && d.message && o) {
      const m = d.message, side = (n) => { const i = String(n).lastIndexOf('@'); return i > 0 ? [n.slice(i + 1), n.slice(0, i)] : [o.id, n]; }, [fo, fn] = side(m.from_name), [ot, tn] = side(m.to_name), k = `${fo}/${fn}>${ot}/${tn}${String(m.text).slice(0, 60)}`, ts = Date.now();
      for (const [x, y] of seen) if (ts - y > 6000) seen.delete(x);
      if (fn !== 'sistema' && !seen.has(k)) { seen.set(k, ts); beam(spot(fo, fn), spot(ot, tn), (off(fo) || o).color || '#8fb4ff'); }   // mail between offices is written in both: shown once
    }
  }
  function refresh() { if (!on || busy) return; drawNow(); loadYou(); }

  // ── hands ──
  function onClick(ev) {
    const b = ev.target.closest('button,a'); if (!b) return;
    if (b.closest('.vz-card') && b.matches('a.fref,[data-cmd-run],[data-cmd-chat]')) { ev.stopPropagation(); ev.preventDefault(); if (props[cur]) H.leave(`#/office/${props[cur].o.id}`); toStop(2); return; }   // files and commands belong to the office they come from
    const D = b.dataset;
    if (D.go) { const [o, e] = D.go.split('/'); H.leave(`#/summoned/${o}/${e}`); toStop(2); }
    else if (D.off) { const o = off(D.off); H.leave(o && o.company ? '#/' : `#/office/${D.off}`); toStop(2); }
    else if (D.note) { const x = H.notifs().find((y) => y.id === Number(D.note)); if (!x) return; H.mark(x.id); if (x.office && x.emp && off(x.office)) H.leave(`#/summoned/${x.office}/${x.emp}`); else H.open(x); toStop(2); }
    else if (D.s) toStop(Number(D.s));
    else if (D.a === 'later') { cur = (cur + 1) % props.length; drawYou(true); }
    else if (D.a === 'readall') { news().forEach((x) => H.mark(x.id)); drawYou(); }
    else if (D.a === 'exit') H.exit();
    else if (D.a === 'full') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
  }
  [now, you, orb, dock].forEach((e) => e.addEventListener('click', onClick));
  const typing = (e) => e && e.closest && e.closest('input,textarea,select,[contenteditable=true]');
  let front = false;   // something was open in front when the key went down: Esc closes that, not Vision
  const onKeyFirst = () => { front = !!document.querySelector('.modal-overlay.open,#wall:not([hidden]),#bellPanel:not([hidden]),.radial.open,.pmenu'); };
  const onKey = (ev) => {
    if (ev.key === 'Escape' && document.querySelector('#bellPanel:not([hidden])')) { document.getElementById('btnBell').click(); ev.preventDefault(); return; }
    if (ev.defaultPrevented || ev.isComposing || typing(ev.target) || ev.metaKey || ev.ctrlKey || ev.altKey || front) return;
    if (ev.key === 'ArrowLeft') toStop(stop() - 1); else if (ev.key === 'ArrowRight') toStop(stop() + 1); else if (ev.key === 'Escape') { if (stop() !== 2) toStop(2); else H.exit(); } else return; ev.preventDefault();
  };
  let settleT = 0;
  const onWheel = (ev) => {   // two fingers sideways: look around
    if (ev.ctrlKey || Math.abs(ev.deltaX) <= Math.abs(ev.deltaY) * 1.2 || !ev.target.closest('#officeApp,#vz-dock,#vz-sky') && ev.target !== body) return;
    for (let n = ev.target; n && n !== app && n.nodeType === 1; n = n.parentNode) if (n.scrollWidth > n.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(n).overflowX) && !n.matches('.sidebar,.scroll')) return;
    ev.preventDefault(); turn(want + ev.deltaX * .055, 160); clearTimeout(settleT); settleT = setTimeout(() => toStop(stop()), 260);
  };
  let drag = null;
  const onDown = (ev) => { if (ev.button || ev.target !== body && ev.target !== app && !ev.target.matches('.main,.work,.center,.comp')) return; drag = { x: ev.clientX, w: want }; body.classList.add('vz-turn'); };
  const onMove = (ev) => { if (drag) turn(drag.w - (ev.clientX - drag.x) * .06, 120); };
  const onUp = () => { if (!drag) return; drag = null; body.classList.remove('vz-turn'); toStop(stop()); };
  const size = () => { W = innerWidth; Hh = innerHeight; cv.width = W; cv.height = Hh; if (W <= 1100 && on) { H.exit(); return; } place(); };
  const EV = [[window, 'keydown', onKeyFirst, { capture: true }], [window, 'keydown', onKey], [window, 'resize', size], [window, 'wheel', onWheel, { passive: false }], [window, 'pointerdown', onDown], [window, 'pointermove', onMove, { passive: true }], [window, 'pointerup', onUp], [window, 'pointercancel', onUp]];

  let token = 0;
  return {
    get on() { return on; }, event, refresh, place, turn,
    async open() {
      if (on) return; const my = ++token; on = true; busy = 1; yaw = want = 0; W = innerWidth; Hh = innerHeight; cv.width = W; cv.height = Hh;
      body.prepend(sky); body.append(cv, dock); app.append(now, you, orb); body.classList.add('vz'); drawNow(); drawYou(true); marks(); void app.offsetWidth; body.classList.add('vz-in');
      const free = await morph(true); if (my !== token) return; busy = 0; place(); free();
      EV.forEach(([e, n, f, o]) => e.addEventListener(n, f, o)); ro = new ResizeObserver(() => place()); [$('.sidebar'), $('.board'), $('.center'), $('#projScreen'), $('.comp')].forEach((e) => e && ro.observe(e)); loadYou(true); drawNow();
    },
    async close() {
      if (!on) return; const my = ++token; busy = 1; EV.forEach(([e, n, f, o]) => e.removeEventListener(n, f, o)); if (ro) ro.disconnect(); app.style.transition = ''; body.classList.remove('vz-in', 'vz-turn'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      const free = await morph(false); if (my !== token) return; on = false; busy = 0; free(); body.classList.remove('vz'); [app, ...app.querySelectorAll('.sidebar,.board,.topbar,.comp')].forEach((e) => { e.style.transform = e.style.transformOrigin = ''; }); [sky, cv, dock, now, you, orb].forEach((e) => e.remove()); beams = []; window.dispatchEvent(new Event('resize'));
    },
  };
}
