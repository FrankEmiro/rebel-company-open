// Vision: the company as a calm control room, full screen and live. Three depths (company > office > person) and one field to talk to whoever you are looking at.
// Kept light on purpose: glass is made of gradients (no live blur), movement is transform/opacity only, and the canvas draws only while a message is flying.
const CSS = `
#vision{--ink:#f5f8fc;--soft:#d3dde8;--warm:#ffd3a1;--ok:#a9e5c8;--bad:#ffb4a8;--glass:rgba(255,255,255,.09);--rim:rgba(255,255,255,.26);--sheet:rgba(24,34,50,.86);--ease:cubic-bezier(.22,1,.36,1);
 --text:var(--ink);--muted:var(--soft);--bg:rgba(0,0,0,.2);--surface:transparent;--surface2:rgba(255,255,255,.1);--border:rgba(255,255,255,.16);--accent:var(--warm);--accent-light:rgba(255,211,161,.14);--on-accent:#2b1d0c;--success:var(--ok);--error:var(--bad);--warning:var(--warm);
 position:fixed;inset:0;z-index:40;overflow:hidden;color:var(--ink);background:#16202e;font:15px/1.45 -apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Inter,sans-serif;-webkit-font-smoothing:antialiased;opacity:0;transition:opacity .5s ease;user-select:none;-webkit-user-select:none}
#vision.in{opacity:1}
body.vz-on>*:not(#vision):not(.modal-overlay):not(.toast-container){display:none!important}
#vision button,#vision input{font:inherit;color:inherit;background:none;border:0}#vision button{cursor:pointer}
#vision :focus-visible{outline:2px solid var(--warm);outline-offset:3px}#vision [hidden]{display:none!important}
.vz-sky{position:absolute;inset:-24px;transition:transform 1s ease-out}
.vz-sky canvas{position:absolute;inset:0;width:100%;height:100%}
.vz-sky i{position:absolute;left:50%;top:87%;width:260vmax;height:260vmax;margin-left:-130vmax;border-radius:50%}
.vz-beams{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}
.vz-layer{position:absolute;inset:0;transition:transform .75s var(--ease),opacity .45s ease,visibility .75s;overflow:hidden auto;scrollbar-width:none}.vz-layer::-webkit-scrollbar{display:none}
.vz-orbit{position:absolute;border:1px solid rgba(255,255,255,.13);border-radius:50%;transition:opacity .5s}
.vz-n{position:absolute;left:0;top:0;width:0;height:0;transition:transform .8s var(--ease),opacity .45s ease}
#vision .vz-lens{position:absolute;width:120px;height:120px;left:-60px;top:-60px;border-radius:50%;padding:0;transform:scale(var(--k,1));transition:transform .8s var(--ease);
 background:radial-gradient(circle at 32% 20%,rgba(255,255,255,.42),rgba(255,255,255,.1) 34%,transparent 58%),radial-gradient(circle at 60% 108%,var(--c),transparent 62%),rgba(255,255,255,.08);
 box-shadow:inset 0 0 0 1px var(--rim),inset 0 -10px 26px -12px rgba(255,255,255,.4),0 18px 36px -18px rgba(6,12,24,.6)}
#vision .vz-lens::after{content:'';position:absolute;left:19%;right:19%;top:4%;height:24%;border-radius:50%;background:linear-gradient(rgba(255,255,255,.42),transparent);pointer-events:none}
#vision .vz-lens:hover{transform:scale(calc(var(--k,1)*1.06))}#vision .vz-lens:active{transform:scale(calc(var(--k,1)*.97));transition-duration:.15s}
.vz-halo{position:absolute;inset:-9px;border-radius:50%;border:2px solid var(--c);opacity:0;pointer-events:none;transition:opacity .6s}
.busy>.vz-lens>.vz-halo{opacity:.95;animation:vzb 3.4s ease-in-out infinite}@keyframes vzb{50%{opacity:.35}}
.vz-n.ask>.vz-lens{box-shadow:inset 0 0 0 2px var(--warm),0 18px 36px -18px rgba(6,12,24,.6)}
.vz-lens .face{position:absolute!important}#vision .face img,#vision .face .ini{border:0;background-color:rgba(255,255,255,.3)}#vision .face .ini{color:#fff}
.vz-lab{position:absolute;width:var(--w,150px);left:calc(var(--w,150px)/-2);top:0;text-align:center;pointer-events:none;transition:transform .8s var(--ease);text-shadow:0 1px 10px rgba(8,16,30,.45)}
.vz-lab b{display:block;font-weight:600;font-size:14.5px;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vz-lab span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:var(--soft);font-size:12.5px;line-height:1.35;overflow-wrap:anywhere}
.vz-n.off{opacity:.5}
.vz-canopy{position:absolute;left:50%;top:58px;width:96vw;height:96vw;margin-left:-48vw;border-radius:50%;pointer-events:none;transform:translate(var(--x),var(--y)) scale(var(--s));opacity:0;transition:transform .85s var(--ease),opacity .5s;
 box-shadow:inset 0 2px 0 rgba(255,255,255,.6),inset 0 0 0 1px rgba(255,255,255,.14)}
.vz-canopy::after{content:'';position:absolute;inset:0;border-radius:50%;background:linear-gradient(rgba(255,255,255,.16),transparent 16%),radial-gradient(circle at 50% -6%,var(--c),transparent 40%);opacity:.42}
#vision[data-l="1"] .vz-canopy,#vision[data-l="2"] .vz-canopy{transform:none;opacity:.85}
#vision[data-l="1"] .vz-map,#vision[data-l="2"] .vz-map{transform:scale(2.4);opacity:0;visibility:hidden}
.vz-room{opacity:0;visibility:hidden}#vision[data-l="1"] .vz-room,#vision[data-l="2"] .vz-room{opacity:1;visibility:visible}
.vz-people{position:absolute;inset:0;overflow:hidden auto;scrollbar-width:none;transition:transform .55s var(--ease),opacity .3s}.vz-people::-webkit-scrollbar{display:none}
.vz-people.l{transform:translateX(-90px);opacity:0}.vz-people.r{transform:translateX(90px);opacity:0}
#vision[data-l="2"] .vz-people .vz-n:not(.me){opacity:.45}
.vz-top{position:absolute;left:28px;right:28px;top:18px;z-index:6;display:flex;align-items:flex-start;gap:14px;pointer-events:none}.vz-top>*{pointer-events:auto}
.vz-id{display:flex;gap:12px;align-items:center;min-width:0}.vz-id h1{font-size:21px;font-weight:600;letter-spacing:-.01em;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vz-id p{color:var(--soft);font-size:13.5px}
.vz-r{margin-left:auto;display:flex;gap:8px;align-items:center;flex:none}
#vision .vz-pill{min-height:40px;padding:0 15px;border-radius:20px;background:var(--glass);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18),inset 0 1px 0 rgba(255,255,255,.3);display:inline-flex;align-items:center;gap:8px;white-space:nowrap;transition:background .25s}
#vision .vz-pill:hover{background:rgba(255,255,255,.18)}#vision .vz-pill.ic{width:40px;padding:0;justify-content:center;flex:none}
#vision .vz-pill.hot{background:var(--warm);color:#2b1d0c;font-weight:600}
.vz-clock{font-size:17px;font-variant-numeric:tabular-nums;padding:0 6px}
.vz-sw{width:34px;height:20px;border-radius:10px;background:rgba(255,255,255,.24);position:relative;transition:background .3s;flex:none}.vz-sw::after{content:'';position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .35s var(--ease)}[aria-pressed=true]>.vz-sw,[aria-checked=true]>.vz-sw{background:#5fbf94}[aria-pressed=true]>.vz-sw::after,[aria-checked=true]>.vz-sw::after{transform:translateX(14px)}
.vz-menu{position:absolute;right:28px;top:68px;z-index:8;width:290px;padding:8px;border-radius:20px;background:var(--sheet);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18),0 24px 60px -20px rgba(4,10,20,.7);transform-origin:90% 0;transition:transform .35s var(--ease),opacity .2s,visibility .35s}.vz-menu.shut{transform:scale(.92);opacity:0;visibility:hidden}
#vision .vz-menu button{display:flex;width:100%;align-items:center;justify-content:space-between;gap:12px;text-align:left;padding:11px 12px;border-radius:13px}#vision .vz-menu button:hover{background:rgba(255,255,255,.09)}
.vz-side{position:absolute;right:20px;top:74px;bottom:20px;width:430px;z-index:7;border-radius:28px;background:linear-gradient(rgba(255,255,255,.1),rgba(255,255,255,.02) 130px),var(--sheet);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18),inset 0 1px 0 rgba(255,255,255,.35),0 30px 80px -30px rgba(4,10,20,.75);display:flex;flex-direction:column;overflow:hidden;transition:transform .7s var(--ease),opacity .4s,visibility .7s}
.vz-side.shut{transform:translateX(calc(100% + 40px));opacity:0;visibility:hidden}
.vz-side header{display:flex;align-items:center;gap:12px;padding:18px 18px 12px}.vz-side header>div:nth-child(2){flex:1;min-width:0}.vz-side h2{font-size:18px;font-weight:600;line-height:1.2}.vz-side header p{color:var(--soft);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vz-scroll{flex:1;overflow:auto;padding:6px 18px 18px;user-select:text;-webkit-user-select:text;overscroll-behavior:contain}
.vz-m{max-width:88%;width:fit-content;margin:0 0 12px;padding:10px 14px;border-radius:19px 19px 19px 6px;background:rgba(255,255,255,.1);overflow-wrap:anywhere}.vz-m.me{margin-left:auto;border-radius:19px 19px 6px 19px;background:rgba(255,211,161,.24)}.vz-m.fresh{animation:vzm .5s var(--ease)}@keyframes vzm{from{opacity:0;transform:translateY(14px)}}
.vz-m small{display:block;color:var(--soft);font-size:11.5px;margin-top:4px}.vz-m .t{white-space:pre-wrap}#vision .vz-more{display:block;margin-top:6px;padding:0;color:var(--warm);font-size:13px}
.vz-now{display:flex;gap:9px;align-items:center;color:var(--soft);font-size:13px;padding:0 2px 6px}.vz-now i{width:8px;height:8px;border-radius:50%;background:var(--ok);flex:none;animation:vzb 1.8s infinite}
.vz-foot{display:flex;gap:8px;padding:0 18px 14px}
.vz-row{display:flex;width:100%;gap:12px;align-items:center;text-align:left;border-radius:16px}#vision button.vz-row{padding:9px 8px}#vision button.vz-row:hover{background:rgba(255,255,255,.08)}.vz-row>div:last-child{min-width:0}.vz-row span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:var(--soft);font-size:13px}
.vz-side h3{font-size:13.5px;font-weight:600;color:var(--soft);margin:18px 0 6px}
.vz-card{transition:transform .5s var(--ease),opacity .35s}.vz-card.go{transform:translateX(110%);opacity:0}
#vision .prop{margin:0;border:0;background:none;padding:0}#vision .prop h4{font-size:16px;font-weight:600;flex-wrap:wrap;margin-bottom:6px}#vision .prop .why{font-size:14px}#vision .prop .note{color:var(--soft)}#vision .prop .risk{background:rgba(255,180,168,.14);color:var(--bad)}#vision .prop .pmin,#vision .prop [data-pall]{display:none}
#vision .prop .acts{display:flex;gap:8px;margin-top:14px}#vision .prop .acts button{min-height:46px;border-radius:23px;padding:0 18px;background:var(--glass);box-shadow:inset 0 0 0 1px rgba(255,255,255,.2);color:var(--ink);font-weight:500;justify-content:center}
#vision .prop input.pp{background:rgba(0,0,0,.25);border-radius:10px;padding:8px 10px;width:100%}
#vision .prop .acts .hold{flex:1;position:relative;overflow:hidden;touch-action:none;box-shadow:inset 0 0 0 1px var(--ok)}.hold i{position:absolute;inset:0;background:var(--ok);opacity:.45;transform:scaleX(0);transform-origin:0 0;transition:transform .25s}.hold.dn i{transform:scaleX(1);transition:transform .8s linear}.hold span{position:relative}
.vz-dock{position:absolute;left:50%;bottom:22px;z-index:6;width:min(620px,calc(100vw - 40px));transform:translateX(-50%);transition:transform .7s var(--ease)}
.vz-dock form{display:flex;align-items:center;gap:8px;padding:6px;border-radius:30px;background:linear-gradient(rgba(255,255,255,.2),rgba(255,255,255,.08));box-shadow:inset 0 0 0 1px rgba(255,255,255,.24),inset 0 1px 0 rgba(255,255,255,.45),0 20px 50px -22px rgba(4,10,20,.75)}
.vz-to{display:flex;align-items:center;gap:8px;padding-left:2px;font-size:14px;flex:none;max-width:44%}.vz-to b{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#vision .vz-dock input{flex:1;min-width:0;height:46px;padding:0 6px;outline:0;background:none;box-shadow:none;border-radius:0;font-size:16px;user-select:text;-webkit-user-select:text}#vision .vz-dock input::placeholder{color:var(--soft);opacity:1}.vz-dock form:focus-within{box-shadow:inset 0 0 0 1.5px var(--warm),0 20px 50px -22px rgba(4,10,20,.75)}
#vision .vz-send{width:46px;height:46px;border-radius:50%;background:var(--warm);color:#2b1d0c;flex:none;font-size:18px;transition:transform .3s var(--ease),opacity .3s}#vision .vz-send:disabled{transform:scale(.8);opacity:.35;cursor:default}
.vz-pop{position:absolute;left:0;right:0;bottom:70px;border-radius:24px;background:#223046;box-shadow:inset 0 0 0 1px rgba(255,255,255,.18),0 24px 60px -20px rgba(4,10,20,.7);padding:8px;animation:vzm .4s var(--ease)}#vision .vz-pop .vz-row[aria-selected=true]{background:rgba(255,255,255,.14)}
.vz-lab span.say{color:var(--ink);animation:vzs .6s ease}@keyframes vzs{from{opacity:0}}
body.vz-on .toast-container{top:74px;bottom:auto;left:50%;right:auto;transform:translateX(-50%);align-items:center}body.vz-on .toast{background:#223046;color:#f5f8fc;border:0;border-radius:20px;padding:10px 18px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.2),0 18px 40px -16px rgba(4,10,20,.7)}
.vz-tasks{position:absolute;left:0;right:0;z-index:4;bottom:96px;display:flex;justify-content:center;gap:8px;padding:0 28px;transition:right .5s}
#vision .vz-tasks button{min-width:0;max-width:270px;text-align:left;padding:8px 14px;border-radius:17px;background:var(--glass);box-shadow:inset 0 0 0 1px rgba(255,255,255,.15);font-size:13px;line-height:1.35}#vision .vz-tasks button:hover{background:rgba(255,255,255,.18)}.vz-tasks b{display:block;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vz-tasks span{color:var(--soft);font-size:12px}
.vz-n.ask .vz-lab span:not(.say){color:var(--warm)}
.lite .vz-halo{animation:none!important}.lite .vz-sky{transition:none}
#vision.wide .vz-dock{transform:translateX(calc(-50% - 225px));width:min(620px,calc(100vw - 510px))}#vision.wide .vz-tasks{right:450px}
@media(max-width:820px){.vz-top{left:14px;right:14px;gap:8px}.vz-clock,.vz-id p,#vision .vz-full{display:none!important}.vz-id h1{font-size:17px}.vz-side{left:10px;right:10px;width:auto;top:66px;bottom:92px}#vision .vz-pill{padding:0 12px}.vz-tasks{display:none}.vz-canopy{width:190vw;height:190vw;margin-left:-95vw}.vz-menu{right:14px}#vision:not([data-l="0"]) :is([data-a=menu],[data-a=exit]),#vision [data-a=power]>span:first-child{display:none}#vision[data-l="2"] .vz-people .vz-n{opacity:0!important}}
@media(prefers-reduced-motion:reduce){#vision *,#vision{animation-duration:.01s!important;animation-iteration-count:1!important;transition-duration:.01s!important}}
`;
const FACES = {   // where the faces sit in a lens: x, y, size (fractions of its diameter)
  1: [[0, 0, .62]], 2: [[-.19, -.1, .46], [.24, .18, .36]], 3: [[-.2, -.13, .42], [.24, -.05, .34], [-.01, .29, .29]], 4: [[-.2, -.17, .39], [.22, -.17, .32], [-.17, .25, .3], [.2, .2, .33]],
  5: [[0, 0, .36], [-.31, -.14, .25], [.31, -.14, .25], [-.2, .29, .25], [.2, .29, .25]], 6: [[0, .01, .34], [0, -.33, .24], [-.32, -.09, .24], [.32, -.09, .24], [-.2, .28, .24], [.2, .28, .24]],
};

export function createVision(H) {
  const { t, esc } = H, mk = (tag, cls = '', html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
  if (!document.getElementById('vz-css')) { const s = document.createElement('style'); s.id = 'vz-css'; s.textContent = CSS; document.head.appendChild(s); }
  const I = (n) => `<i class="ph-bold ph-${n}" aria-hidden="true"></i>`;
  const root = mk('div', '', `<div class="vz-sky"><canvas></canvas><i></i></div>
    <div class="vz-canopy"></div><div class="vz-layer vz-map"><div class="vz-orbit"></div></div>
    <div class="vz-layer vz-room"><div class="vz-tasks"></div></div><canvas class="vz-beams"></canvas>
    <div class="vz-top"><div class="vz-id"><button class="vz-pill ic" data-a="up" aria-label="${t('Back')}">${I('caret-left')}</button><div style="min-width:0"><h1></h1><p></p></div></div>
      <div class="vz-r"><button class="vz-pill ic" data-a="prev" aria-label="${t('Previous office')}">${I('arrow-left')}</button><button class="vz-pill ic" data-a="next" aria-label="${t('Next office')}">${I('arrow-right')}</button>
      <button class="vz-pill" data-a="power" aria-pressed="false"><span></span><span class="vz-sw"></span></button><span class="vz-clock"></span><button class="vz-pill" data-a="you"></button>
      <button class="vz-pill ic" data-a="menu" aria-label="${t('View options')}" aria-expanded="false">${I('sliders-horizontal')}</button><button class="vz-pill ic" data-a="exit" aria-label="${t('Back to the normal view')}" title="${t('Back to the normal view')}">${I('x')}</button></div></div>
    <div class="vz-menu shut"><button role="switch" data-show="work">${t('What they are doing')}<span class="vz-sw"></span></button><button role="switch" data-show="msg">${t('Messages between colleagues')}<span class="vz-sw"></span></button><button role="switch" data-show="reply">${t('Answers for me')}<span class="vz-sw"></span></button><button class="vz-full" data-a="full">${t('Full screen')}${I('arrows-out')}</button></div>
    <section class="vz-side vz-you shut" aria-label="${t('For you')}"></section><section class="vz-side vz-chat shut" aria-label="${t('Conversation')}"></section>
    <div class="vz-dock"><div class="vz-pop" role="listbox" hidden></div><form><div class="vz-to"></div><input autocomplete="off" enterkeyhint="send"><button class="vz-pill ic" type="button" data-a="go" title="${t('Go to an office or a person')} ( / )" aria-label="${t('Go to an office or a person')}">${I('magnifying-glass')}</button><button class="vz-send" aria-label="${t('Send')}" disabled>${I('arrow-up')}</button></form></div>`);
  root.id = 'vision'; root.dataset.l = '0';
  const q = (s) => root.querySelector(s), sky = q('.vz-sky'), map = q('.vz-map'), room = q('.vz-room'), canopy = q('.vz-canopy'), chat = q('.vz-chat'), you = q('.vz-you'), menu = q('.vz-menu'), inp = q('.vz-dock input'), pop = q('.vz-pop'), cv = q('.vz-beams'), g = cv.getContext('2d');
  let on = false, lvl = 0, oid = '', pid = 0, st = null, stFor = '', people = null, orbs = new Map(), pel = new Map(), youOpen = false, W = 0, Hh = 0, timers = [];
  let show = { work: true, msg: true, reply: true }; try { show = { ...show, ...JSON.parse(localStorage.getItem('vision-show') || '{}') }; } catch {}

  // ── data ──
  const offs = () => H.offices().filter((o) => !o.remote), comp = () => offs().find((o) => o.company), off = (id) => offs().find((o) => o.id === id), rest = () => offs().filter((o) => !o.company);
  const req = async (o, path, method = 'GET', body) => { const r = await fetch(path, { method, headers: { 'content-type': 'application/json', 'x-office': o }, body: body ? JSON.stringify(body) : undefined }); const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(j.error || t('Error {status}', { status: r.status })); throw e; } return j; };
  const lead = (o) => { const l = (o && o.team) || []; return (!o.manager_off && l.find((e) => e.admin && e.active)) || l.find((e) => e.active) || null; };
  const target = () => { const o = off(oid) || comp(); if (!o) return null; const e = lvl === 2 ? (o.team || []).find((x) => x.id === pid) : lead(o); return e ? { o, e } : null; };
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

  // ── places ──
  const free = () => (youOpen || lvl === 2) && W > 820 ? W - 450 : W;
  function rows(n, w, h, max, min, ratio) {   // the biggest cells that fit; below the minimum the area scrolls
    let best = { s: 0, c: 1 }; for (let c = 1; c <= n; c++) { const s = Math.min(w / c, h / Math.ceil(n / c) / ratio, max); if (s > best.s + .5) best = { s, c }; }
    if (best.s < min) best = { s: min, c: Math.max(1, Math.floor(w / min)) };
    const { s, c } = best, r = Math.ceil(n / c), tall = r * s * ratio, y0 = Math.max(0, (h - tall) / 2), p = [];
    for (let i = 0; i < n; i++) { const row = Math.floor(i / c), inRow = Math.min(c, n - row * c); p.push([w / 2 + ((i % c) - (inRow - 1) / 2) * s, y0 + row * s * ratio + s * ratio * .4]); }
    return { p, s, tall: tall > h + 1 ? tall : 0 };
  }
  function ring(n, w, h) {   // evenly spaced along an oval
    const d = Math.min(128, h * .2), ry = (h - d - 46) / 2, rx = Math.min(w * .39, 640), N = 720, pts = [], len = [0], a0 = n === 2 ? Math.PI : -Math.PI / 2;
    for (let i = 0; i <= N; i++) { const a = a0 + i / N * Math.PI * 2; pts.push([Math.cos(a) * rx, Math.sin(a) * ry]); if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); }
    const step = len[N] / n, p = []; for (let i = 0, j = 0; i < n; i++) { while (len[j] < i * step) j++; p.push(pts[j]); }
    return { p, d: Math.min(d, step * .6), step, rx, ry };
  }
  const put = (el, x, y, d, w) => { el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; el.style.setProperty('--k', (d / 120).toFixed(3)); el.style.setProperty('--w', `${Math.round(w)}px`); el.lastChild.style.transform = `translateY(${Math.round(d / 2 + 9)}px)`; };
  function place() {
    const w = free(), top = 76, h = Hh - top - 104, list = rest(), co = comp(), orb = q('.vz-orbit'); if (!W) return;
    let tall = 0;
    if (list.length <= 12 && w >= 700 && h >= 380) {
      const r = ring(Math.max(1, list.length), w, h), cx = w / 2, cy = top + (h - 40) / 2 + 2;
      list.forEach((o, i) => { const e = orbs.get(o.id); if (e) put(e, cx + r.p[i][0], cy + r.p[i][1], r.d, Math.min(170, r.step - 12)); });
      if (co && orbs.get(co.id)) put(orbs.get(co.id), cx, cy - 4, Math.min(150, h * .26), 220);
      orb.style.cssText = `left:${cx - r.rx}px;top:${cy - r.ry}px;width:${r.rx * 2}px;height:${r.ry * 2}px;opacity:${list.length > 1 ? 1 : 0}`;
    } else {
      const all = co ? [co, ...list] : list, r = rows(all.length, w - 24, h, 200, 118, 1.2); tall = r.tall; orb.style.opacity = 0;
      all.forEach((o, i) => { const e = orbs.get(o.id); if (e) put(e, 12 + r.p[i][0], top + r.p[i][1], r.s * .62, r.s - 10); });
    }
    let pad = map.querySelector('.vz-pad'); if (!pad) { pad = mk('div', 'vz-pad'); map.append(pad); } pad.style.height = tall ? `${tall + top + 120}px` : '0';
    if (people && st) {
      const hasT = q('.vz-tasks').childElementCount, n = st.employees.length, hh = Hh - 118 - (hasT ? 168 : 112), r = rows(n, w - 40, hh, 210, 124, 1.12);
      st.employees.forEach((e, i) => { const el = pel.get(e.id); if (el) put(el, 20 + r.p[i][0], 118 + r.p[i][1], Math.min(118, r.s * .54), r.s - 14); });
      let p2 = people.querySelector('.vz-pad'); if (!p2) { p2 = mk('div', 'vz-pad'); people.append(p2); } p2.style.height = r.tall ? `${r.tall + 290}px` : '0';
    }
  }
  function node(id, label) { const n = mk('div', 'vz-n', `<button class="vz-lens"><span class="vz-halo"></span></button><div class="vz-lab"><b></b><span></span></div>`); n.firstChild.setAttribute('aria-label', label); n.dataset.id = id; return n; }
  const setT = (el, v) => { if (el.textContent !== v) el.textContent = v; };
  function facesIn(lens, team) {
    const l = [...team].filter((e) => e.active).sort((a, b) => (b.admin ? 1 : 0) - (a.admin ? 1 : 0) || a.id - b.id).slice(0, 6), key = l.map((e) => `${e.id}${e.name}${e.avatar}`).join('|'); if (lens.dataset.f === key) return; lens.dataset.f = key;
    lens.querySelectorAll('.face').forEach((x) => x.remove());
    l.forEach((e, i) => { const [x, y, s] = FACES[l.length][i], d = mk('div', '', H.face(e, Math.round(s * 120), false)).firstElementChild; d.style.left = `${60 + x * 120 - s * 60}px`; d.style.top = `${60 + y * 120 - s * 60}px`; lens.append(d); });
  }
  function drawMap() {
    const l = offs(), ids = new Set(l.map((o) => o.id));
    for (const [id, e] of orbs) if (!ids.has(id)) { e.remove(); orbs.delete(id); }
    for (const o of l) {
      let e = orbs.get(o.id); if (!e) { e = node(o.id, o.name); orbs.set(o.id, e); map.append(e); }
      e.style.setProperty('--c', o.color || '#8fb4ff'); e.className = `vz-n${o.open ? '' : ' off'}${o.working ? ' busy' : ''}${o.proposals ? ' ask' : ''}`;
      const s = o.proposals ? t('Waiting for you') : o.working ? t('{n} at work', { n: o.working }) : !o.open ? t('Off') : o.pending ? (o.pending === 1 ? t('1 message to read') : t('{n} messages to read', { n: o.pending })) : t('All quiet');
      setT(e.lastChild.firstChild, o.name); const sp = e.lastChild.lastChild, w = whis.get(o.id); setT(sp, w ? w.s : s); sp.classList.toggle('say', !!w); e.firstChild.setAttribute('aria-label', `${o.name}, ${s}`); facesIn(e.firstChild, o.team || []);
    }
  }
  const line = (e) => !e.active ? t('Not active') : e.working ? human(e.activity) || t('Working…') : e.pending ? (e.pending === 1 ? t('1 message to read') : t('{n} messages to read', { n: e.pending })) : e.role || '';
  function drawPeople(fresh) {
    if (!st) return; const o = off(oid); if (!o) return;
    if (fresh || !people) { if (people) { const old = people; old.classList.add(fresh === 1 ? 'l' : 'r'); setTimeout(() => old.remove(), 600); } people = mk('div', `vz-people${fresh === 1 ? ' r' : fresh === -1 ? ' l' : ''}`); room.prepend(people); pel = new Map(); const p = people; if (fresh) { void p.offsetWidth; } requestAnimationFrame(() => { p.classList.remove('l', 'r'); }); }
    st.employees.sort((a, b) => (b.admin ? 1 : 0) - (a.admin ? 1 : 0) || a.sort - b.sort || a.id - b.id);
    const ids = new Set(st.employees.map((e) => e.id)); for (const [id, e] of pel) if (!ids.has(id)) { e.remove(); pel.delete(id); }
    for (const e of st.employees) {
      let n = pel.get(e.id); if (!n) { n = node(e.id, e.name); pel.set(e.id, n); people.append(n); }
      n.style.setProperty('--c', o.color || '#8fb4ff'); n.className = `vz-n${e.active ? '' : ' off'}${e.working ? ' busy' : ''}${lvl === 2 && e.id === pid ? ' me' : ''}`;
      setT(n.lastChild.firstChild, e.name); setT(n.lastChild.lastChild, line(e)); n.firstChild.setAttribute('aria-label', `${e.name}, ${line(e)}`);
      const k = `${e.name}${e.avatar}`; if (n.firstChild.dataset.f !== k) { n.firstChild.dataset.f = k; n.firstChild.querySelectorAll('.face').forEach((x) => x.remove()); const f = mk('div', '', H.face(e, 102, false)).firstElementChild; f.style.left = f.style.top = '9px'; n.firstChild.append(f); }
    }
    const label = { doing: t('In progress'), review: t('To check'), blocked: t('Blocked') }, rank = { blocked: 0, review: 1, doing: 2 };
    const ts = st.tasks.filter((x) => label[x.status]).sort((a, b) => rank[a.status] - rank[b.status]).slice(0, W > 1100 && free() === W ? 4 : 2), html = ts.map((x) => `<button data-task="${esc(x.assignee || '')}"><b>${esc(x.title)}</b><span>${label[x.status]}${x.assignee ? ` · ${esc(x.assignee)}` : ''}</span></button>`).join(''), box = q('.vz-tasks'); if (box.__h !== html) { box.__h = html; box.innerHTML = html; }
  }
  function drawTop() {
    const l = offs(), o = off(oid), work = l.reduce((a, x) => a + (x.working || 0), 0), here = lvl && o;
    setT(q('.vz-id h1'), here ? o.name : H.company() || t('Your company'));
    setT(q('.vz-id p'), here ? [o.working ? t('{n} at work', { n: o.working }) : o.open ? t('All quiet') : t('Off'), o.tasks_open ? (o.tasks_open === 1 ? t('1 open task') : t('{n} open tasks', { n: o.tasks_open })) : ''].filter(Boolean).join(' · ') : work ? t('{n} at work', { n: work }) : t('All quiet'));
    q('[data-a=up]').hidden = !lvl; const many = rest().length > 1 && lvl > 0 && W > 820; q('[data-a=prev]').hidden = q('[data-a=next]').hidden = !many;
    const p = q('[data-a=power]'); p.hidden = !here; if (here) { p.setAttribute('aria-pressed', !!o.open); setT(p.firstChild, o.open ? t('Office on') : t('Office off')); }
    const n = decide(), nw = news().length, y = q('[data-a=you]'); y.classList.toggle('hot', n > 0); setT(y, n ? (n === 1 ? t('1 waiting for you') : t('{n} waiting for you', { n })) : nw ? t('For you: {n}', { n: nw }) : t('For you')); y.setAttribute('aria-expanded', youOpen);
    root.querySelectorAll('[data-show]').forEach((b) => b.setAttribute('aria-checked', !!show[b.dataset.show]));
    const tg = target(), to = q('.vz-to'), k = tg ? `${tg.o.id}${tg.e.id}${tg.e.name}${tg.e.avatar}` : ''; if (to.dataset.k !== k) { to.dataset.k = k; to.innerHTML = tg ? `${H.face(tg.e, 42, false)}<b>${esc(tg.e.name)}</b>` : ''; inp.placeholder = tg ? t('Write a message…') : t('Nobody to write to here'); inp.setAttribute('aria-label', tg ? t('Message to {name}', { name: tg.e.name }) : ''); }
  }
  const clock = () => setT(q('.vz-clock'), new Date().toLocaleTimeString(H.locale, { hour: '2-digit', minute: '2-digit' }));
  function paintSky() {   // same hours as the 3D building, deep enough for white text
    const s = H.sky(), rgb = (v) => v.match(/\d+/g).slice(0, 3).map(Number), c = (v, f, a = 1) => `rgba(${rgb(v).map((x) => Math.round(x * f)).join(',')},${a})`, mix = rgb(s.top).map((x, i) => Math.round(x * .72 + rgb(s.bot)[i] * .28)).join(','), f = s.day ? .4 : .5, land = sky.querySelector('i').style;
    sky.style.background = `radial-gradient(75% 34% at 50% 90%,${c(s.bot, f * 1.05, .85)},transparent),linear-gradient(${c(s.top, f * .66)},${c(s.top, f)} 50%,${c(mix, f * 1.08)} 90%)`;
    land.background = `radial-gradient(circle at 50% 0,${c(mix, f * .62)},${c(s.top, f * .4)} 24%)`; land.boxShadow = `inset 0 2px 1px ${c(s.bot, 1, .7)},inset 0 26px 60px -20px ${c(s.bot, .9, .5)},0 -18px 90px ${c(s.bot, .8, .4)}`;
    const k = sky.querySelector('canvas'); k.style.opacity = s.day ? .25 : .9;
  }
  function stars() { const k = sky.querySelector('canvas'), w = k.width = W + 48, h = k.height = Hh + 48, x = k.getContext('2d'); let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; x.fillStyle = '#fff'; for (let i = 0; i < 130; i++) { x.globalAlpha = .15 + rnd() * .6; x.beginPath(); x.arc(rnd() * w, rnd() * h * .74, .4 + rnd() * .9, 0, 7); x.fill(); } }

  // ── messages flying between people: drawn only while one is in the air ──
  let beams = [], raf = 0; const seen = new Map();
  const mid = (el) => { if (!el || !el.isConnected) return null; const r = el.getBoundingClientRect(); return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; };
  const spot = (o, name) => { if (name === 'utente') return mid(q('.vz-send')); if (lvl) { if (o !== oid || !st) return null; const e = st.employees.find((x) => x.name === name); return e && pel.get(e.id) ? mid(pel.get(e.id).firstChild) : null; } return orbs.get(o) ? mid(orbs.get(o).firstChild) : null; };
  function beam(a, b, col, end) { if (!a || !b || document.hidden || beams.length > 11 || Math.hypot(a[0] - b[0], a[1] - b[1]) < 30) return; beams.push({ a, b, col, end, t: performance.now() }); if (!raf) raf = requestAnimationFrame(fly); }
  function fly(now) {
    raf = 0; g.clearRect(0, 0, W, Hh); const lite = root.classList.contains('lite');
    beams = beams.filter((b) => { const k = (now - b.t) / 1500; if (k < 1) return true; if (b.end && b.end.animate) b.end.animate([{ scale: 1 }, { scale: 1.07 }, { scale: 1 }], { duration: 420, easing: 'ease-out' }); return false; });
    for (const b of beams) {
      const k = Math.max(0, (now - b.t) / 1500), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), [x1, y1] = b.a, [x2, y2] = b.b, mx = (x1 + x2) / 2 + (y2 - y1) * .16, my = (y1 + y2) / 2 - (x2 - x1) * .16;
      for (let j = lite ? 3 : 23; j >= 0; j--) { const v = e - j * .008; if (v < 0) continue; const u = 1 - v; g.globalAlpha = (1 - j / 24) * (j ? .55 : 1); g.fillStyle = j ? b.col : '#fff'; g.beginPath(); g.arc(u * u * x1 + 2 * u * v * mx + v * v * x2, u * u * y1 + 2 * u * v * my + v * v * y2, j ? 4.4 - j * .17 : 3.4, 0, 7); g.fill(); }
    }
    g.globalAlpha = 1; if (beams.length) raf = requestAnimationFrame(fly);
  }
  const whis = new Map();
  function whisper(id, who, text) {   // what someone is doing, said for a few seconds under the name of their office
    if (lvl || document.hidden || !text || !orbs.get(id)) return; const w = whis.get(id); if (w) clearTimeout(w.t);
    whis.set(id, { s: `${who}: ${text}`.slice(0, 120), t: setTimeout(() => { whis.delete(id); drawMap(); }, 5000) }); drawMap();
  }
  const hush = () => { whis.forEach((w) => clearTimeout(w.t)); whis.clear(); drawMap(); };
  function reply(o, e, text) { closeGo(); const b = H.brief(text); pop.hidden = false; pop.dataset.m = 'r'; pop.innerHTML = `<button class="vz-row" data-go="${esc(o.id)}/${e.id}">${H.face(e, 42, false)}<div><b>${esc(e.name)}</b><span style="-webkit-line-clamp:3">${esc(plain(b.brief || b.body).slice(0, 320))}</span></div></button>`; clearTimeout(reply.t); reply.t = setTimeout(() => { if (pop.dataset.m === 'r') closeGo(); }, 14000); }

  // ── person ──
  let msgs = [], sig = '', chatSeq = 0, openM = new Set();
  async function loadChat(first) {
    const o = oid, p = pid, my = ++chatSeq; let r; try { r = await req(o, `/api/messages?employee=${p}${first ? '' : `&sig=${sig}`}`); } catch { return; }
    if (my !== chatSeq || o !== oid || p !== pid || lvl !== 2) return; if (!r.same) { sig = r.length ? `${r[r.length - 1].id}:${r.length}` : '0:0'; } drawChat(r.same ? null : r.slice(-40), first);
  }
  function drawChat(list, first) {
    const e = (st && stFor === oid && st.employees.find((x) => x.id === pid)) || ((off(oid) || {}).team || []).find((x) => x.id === pid); if (!e) return;
    if (first || !chat.firstElementChild) { openM = new Set(); chat.innerHTML = `<header>${H.face(e, 52, false)}<div><h2>${esc(e.name)}</h2><p>${esc(e.role || '')}</p></div><button class="vz-pill ic" data-a="up" aria-label="${t('Close')}">${I('x')}</button></header><div class="vz-scroll"></div><div class="vz-foot"><button class="vz-pill" data-a="chat">${t('Full chat')}</button><button class="vz-pill" data-a="stop">${t('Stop')}</button></div>`; }
    const box = chat.querySelector('.vz-scroll'), low = first || box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    if (list) { const old = new Set(msgs.map((m) => m.id)); msgs = list; box.innerHTML = msgs.map((m) => msgHtml(m, !first && !old.has(m.id))).join('') || `<p style="color:var(--soft);padding:30px 0;text-align:center">${t('No messages yet. Write the first one below.')}</p>`; }
    let now = box.querySelector('.vz-now'); if (e.working) { if (!now) { now = mk('div', 'vz-now', '<i></i><span></span>'); } box.append(now); setT(now.lastChild, human(e.activity) || t('Working…')); } else if (now) now.remove();
    chat.querySelector('[data-a=stop]').hidden = !e.working; if (low) box.scrollTop = box.scrollHeight;
  }
  function msgHtml(m, fresh) { const me = m.from_name === 'utente', b = me ? { body: m.text, brief: '' } : H.brief(m.text), long = !b.brief && b.body.length > 900, full = openM.has(m.id); return `<div class="vz-m${me ? ' me' : ''}${fresh ? ' fresh' : ''}">${me ? `<div class="t">${esc(m.text)}</div>` : H.md(full ? b.body : b.brief || (long ? `${b.body.slice(0, 600)}…` : b.body))}${b.brief || long ? `<button class="vz-more" data-more="${m.id}">${full ? t('Show less') : t('Read everything')}</button>` : ''}<small>${H.hm(m.ts)}</small></div>`; }

  // ── for you: one decision at a time ──
  let props = [], propSeq = 0, at = 0, propKey = '', holding = false;
  const decide = () => offs().reduce((a, o) => a + (o.proposals || 0), 0) + H.notifs().filter((x) => !x.read && x.kind === 'decide' && x.type !== 'proposal').length;
  const news = () => H.notifs().filter((x) => !x.read && x.kind !== 'decide');
  async function loadYou(force) {
    if (!youOpen) return; const my = ++propSeq, out = [];
    await Promise.all(offs().filter((o) => o.proposals).map(async (o) => { try { const s = await req(o.id, '/api/state'); s.proposals.forEach((p) => out.push({ o, s, p })); } catch {} }));
    if (my !== propSeq || !youOpen) return; out.sort((a, b) => (a.p.ts < b.p.ts ? -1 : 1)); props = out; drawYou(force);
  }
  function drawYou(force) {
    const k = JSON.stringify([props.map((x) => [x.o.id, x.p.id]), at, H.notifs().filter((x) => !x.read).map((x) => x.id)]); if ((!force && k === propKey) || holding || (you.contains(document.activeElement) && document.activeElement.matches('input.pp'))) return; propKey = k;
    if (at >= props.length) at = 0; const c = props[at], peer = H.notifs().filter((x) => !x.read && x.kind === 'decide' && x.type !== 'proposal'), nw = news();
    const row = (x) => { const o = off(x.office), e = o && (o.team || []).find((y) => y.id === x.emp); return `<button class="vz-row" data-note="${x.id}">${e ? H.face(e, 40, false) : ''}<div><b>${esc(x.title)}</b><span>${esc(plain(x.body))}</span></div></button>`; };
    you.innerHTML = `<header><div style="display:none"></div><div><h2>${props.length ? t('Waiting for you') : t('For you')}</h2><p>${c ? `${esc(c.o.name)}${props.length > 1 ? ` · ${t('{i} of {n}', { i: at + 1, n: props.length })}` : ''}` : t('Nothing to decide')}</p></div>${props.length > 1 ? `<button class="vz-pill" data-a="later">${t('Next one')}</button>` : ''}<button class="vz-pill ic" data-a="you" aria-label="${t('Close')}">${I('x')}</button></header><div class="vz-scroll">${c ? `<div class="vz-card">${H.propCard(c.s, c.p)}</div>` : ''}${peer.map(row).join('')}${nw.length ? `<h3>${t('Finished for you')}</h3>${nw.slice(0, 8).map(row).join('')}<button class="vz-more" data-a="readall">${t('Mark all as read')}</button>` : ''}</div>`;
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
    card.classList.add('go'); beam(mid(card), lvl ? null : mid((orbs.get(c.o.id) || {}).firstChild), what === 'approve' ? '#a9e5c8' : '#ffb4a8', orbs.get(c.o.id) && orbs.get(c.o.id).firstChild); H.toast(what === 'approve' ? t('Approved and applied (takes effect at the next wake-up).') : t('Rejected.'), 'ok');
    setTimeout(async () => { await H.reload(); loadYou(true); }, 420);
  }
  function setYou(v) { if (v === youOpen) return; youOpen = v; if (v) { hush(); if (lvl === 2) go(oid); at = 0; propKey = ''; if (!you.firstElementChild) drawYou(true); loadYou(true); } sides(); }
  function sides() { chat.classList.toggle('shut', lvl !== 2); you.classList.toggle('shut', !youOpen); root.classList.toggle('wide', free() < W); drawTop(); place(); }

  // ── go to… ──
  let goSel = 0;
  function closeGo() { pop.hidden = true; pop.dataset.m = ''; pop.innerHTML = ''; }
  function drawGo() {
    const s = inp.value; if (!s.startsWith('/')) { if (pop.dataset.m === 'g') closeGo(); return; }
    const nrm = (x) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), w = nrm(s.slice(1).trim()), l = [];
    for (const o of offs()) { l.push({ k: o.id, n: o.name, s: t('Office'), e: lead(o) }); for (const e of o.team || []) if (e.active) l.push({ k: `${o.id}/${e.id}`, n: e.name, s: o.name, e }); }
    const hit = l.map((x) => ({ x, r: !w ? (x.k.includes('/') ? 9 : 0) : nrm(x.n).startsWith(w) ? 0 : nrm(x.n).includes(w) ? 1 : nrm(`${x.n} ${x.s}`).includes(w) ? 2 : 9 })).filter((x) => x.r < 9).sort((a, b) => a.r - b.r).slice(0, 6).map((x) => x.x);
    goSel = Math.max(0, Math.min(goSel, hit.length - 1)); pop.hidden = false; pop.dataset.m = 'g';
    pop.innerHTML = hit.map((x, i) => `<button type="button" role="option" class="vz-row" aria-selected="${i === goSel}" data-go="${esc(x.k)}">${H.face(x.e, 36, false)}<div><b>${esc(x.n)}</b><span>${esc(x.s)}</span></div></button>`).join('') || `<p style="padding:12px;color:var(--soft)">${t('Nobody with this name.')}</p>`;
  }

  // ── moving around: the address says where you are, so the browser's back button works too ──
  const go = (p = '') => { const h = `#/vision${p ? `/${p}` : ''}`; if (location.hash === h) apply(); else location.hash = h; };
  const up = () => { if (!pop.hidden) { if (inp.value.startsWith('/')) inp.value = ''; closeGo(); } else if (!menu.classList.contains('shut')) setMenu(false); else if (youOpen) setYou(false); else if (lvl === 2) go(oid); else if (lvl === 1) go(); };
  const step = (d) => { const l = rest(), i = l.findIndex((o) => o.id === oid); if (l.length > 1) go(l[(i + d + l.length) % l.length].id); };
  function setMenu(v) { menu.classList.toggle('shut', !v); q('[data-a=menu]').setAttribute('aria-expanded', v); }
  let stSeq = 0;
  async function loadRoom(fresh) { const o = oid, my = ++stSeq; let s; try { s = await req(o, '/api/state'); } catch (e) { if (o === oid && lvl) H.toast(e.message, 'error'); return; } if (my !== stSeq || o !== oid || !lvl) return; st = s; stFor = o; drawPeople(fresh); place(); if (lvl === 2) drawChat(null); }
  function apply() {
    const m = location.hash.match(/^#\/vision(?:\/([a-z0-9-]+)(?:\/(\d+))?)?/) || [], was = { lvl, oid, pid }, o = m[1] && off(m[1]);
    if (m[1] && !o) return go(); const e = o && m[2] && (o.team || []).find((x) => x.id === Number(m[2]));
    lvl = o ? (e ? 2 : 1) : 0; oid = o ? o.id : was.oid; pid = e ? e.id : 0; if (lvl) hush(); if (lvl === 2) youOpen = false;
    if (lvl && (!was.lvl || was.oid !== oid)) {
      const col = o.color || '#8fb4ff', l = rest(), a = l.findIndex((x) => x.id === was.oid), b = l.findIndex((x) => x.id === oid); let dir = 0;
      if (!was.lvl) { if (people) { people.remove(); people = null; } from(oid); canopy.style.setProperty('--c', col); void canopy.offsetWidth; } else { dir = b === a + 1 || (a === l.length - 1 && !b) ? 1 : b > a ? 1 : -1; if (!b && a === l.length - 1) dir = 1; else if (!a && b === l.length - 1) dir = -1; canopy.style.setProperty('--c', col); }
      const quick = { employees: (o.team || []).map((x) => ({ ...x, role: '', activity: '' })), tasks: [], proposals: [] }; st = quick; stFor = oid; drawPeople(dir); loadRoom(0);
    } else if (!lvl && was.lvl) { from(was.oid); oid = ''; st = null; setTimeout(() => { if (!lvl && people) { people.remove(); people = null; } }, 700); const n = orbs.get(was.oid); if (n && root.contains(document.activeElement) && document.activeElement !== inp) n.firstChild.focus({ preventScroll: true }); }
    root.dataset.l = lvl; if (lvl) drawPeople(0);
    if (lvl === 2 && (was.pid !== pid || was.oid !== oid || was.lvl !== 2)) { msgs = []; sig = ''; drawChat([], true); chat.querySelector('.vz-scroll').innerHTML = ''; loadChat(true); H.notifs().filter((x) => !x.read && x.type === 'agent' && x.office === oid && x.emp === pid).forEach((x) => H.mark(x.id)); }
    if (was.oid !== oid || was.pid !== pid || was.lvl !== lvl) { if (inp.value.startsWith('/')) inp.value = ''; closeGo(); setMenu(false); }
    sides(); sendable();
  }
  function from(id) {   // the canopy grows out of the lens you pressed, and goes back into it
    const n = orbs.get(id), m = n && n.style.transform.match(/translate\((-?\d+)px,\s*(-?\d+)px\)/); if (!m) return; const x = Number(m[1]), y = Number(m[2]) - map.scrollTop, D = W > 820 ? W * .96 : W * 1.9;
    canopy.style.setProperty('--x', `${x - W / 2}px`); canopy.style.setProperty('--y', `${y - 58 - D / 2}px`); canopy.style.setProperty('--s', (120 * Number(n.style.getPropertyValue('--k') || 1) / D).toFixed(4)); map.style.transformOrigin = `${x}px ${y}px`;
  }

  // ── writing ──
  const sendable = () => { q('.vz-send').disabled = !target() || !inp.value.trim() || inp.value.startsWith('/'); };
  let sending = false;
  async function send() {
    if (inp.value.startsWith('/')) { const b = pop.querySelectorAll('[data-go]')[goSel]; if (b) b.click(); return; }
    const tg = target(), text = inp.value.trim(); if (!tg || !text || sending) return; sending = true; let r;
    try { r = await req(tg.o.id, '/api/send', 'POST', { to: tg.e.name, text }); } catch (e) { sending = false; H.toast(e.message, 'error'); return; }   // the text stays in the field
    sending = false; if (inp.value.trim() === text) inp.value = ''; sendable();
    H.toast(r.office_open ? t('Sent to {name}', { name: tg.e.name }) : t('{name} will read it when the office is on', { name: tg.e.name }), r.office_open ? 'ok' : '');
    if (lvl === 2) loadChat();
  }

  // ── live events ──
  let deb = 0, debC = 0;
  function event(d) {
    if (!on) return; const o = off(d.office);
    if (d.type === 'employee' && d.activity && o) { const e = (o.team || []).find((x) => x.id === d.id), s = human(d.activity); if (e && show.work) whisper(o.id, e.name, s); if (oid === o.id && st) { const x = st.employees.find((y) => y.id === d.id); if (x) { x.working = true; x.activity = d.activity; drawPeople(0); if (lvl === 2 && pid === d.id) drawChat(null); } } }
    if (d.type === 'message' && d.message && o) {
      const m = d.message, side = (n) => { const i = String(n).lastIndexOf('@'); return i > 0 ? [n.slice(i + 1), n.slice(0, i)] : [o.id, n]; }, [fo, fn] = side(m.from_name), [ot, tn] = side(m.to_name), k = `${fo}/${fn}>${ot}/${tn}${String(m.text).slice(0, 60)}`, now = Date.now();
      for (const [x, y] of seen) if (now - y > 6000) seen.delete(x);
      if (fn !== 'sistema' && !seen.has(k)) {   // mail between offices is written in both: shown once
        seen.set(k, now); const mine = fn === 'utente' || tn === 'utente';
        if (mine ? show.reply || fn === 'utente' : show.msg) { const end = tn === 'utente' ? q('.vz-send') : lvl ? null : (orbs.get(ot) || {}).firstChild; beam(spot(fo, fn), spot(ot, tn), (off(fo) || o).color || '#ffd3a1', end); }
        if (!mine && show.msg) { const e = off(fo); if (e) whisper(fo, fn, t('writes to {name}', { name: tn })); }
        if (tn === 'utente' && show.reply && (m.kind === 'chat' || m.kind === 'report') && !(lvl === 2 && oid === fo && (st && (st.employees.find((x) => x.id === pid) || {}).name === fn)) && !inp.value.startsWith('/')) { const s = off(fo), e = s && (s.team || []).find((x) => x.name === fn); if (e) reply(s, e, m.text); }
      }
      if (lvl === 2 && oid === o.id) { clearTimeout(debC); debC = setTimeout(() => loadChat(), 150); }
    }
    if (lvl && d.office === oid && d.type !== 'event' && !(d.type === 'employee' && d.activity)) { clearTimeout(deb); deb = setTimeout(() => loadRoom(0), 350); }
  }
  function refresh() { if (!on) return; if (lvl && !off(oid)) { go(); return; } drawMap(); drawTop(); place(); sendable(); if (youOpen) loadYou(); }

  // ── hands ──
  root.addEventListener('click', async (ev) => {
    const b = ev.target.closest('button,a'); if (!menu.classList.contains('shut') && !ev.target.closest('.vz-menu,[data-a=menu]')) setMenu(false); if (!b) return;
    if (b.matches('a.fref,[data-cmd-run],[data-cmd-chat]')) { ev.stopPropagation(); ev.preventDefault(); const c = props[at]; return H.leave(lvl === 2 ? `#/summoned/${oid}/${pid}` : c ? `#/office/${c.o.id}` : '#/'); }   // files and commands belong to the full chat, which knows the right office
    const n = b.closest('.vz-n'); if (n) { if (n.parentNode === map) { go(n.dataset.id); q('[data-a=up]').focus({ preventScroll: true }); } else go(Number(n.dataset.id) === pid && lvl === 2 ? oid : `${oid}/${n.dataset.id}`); return; }
    const D = b.dataset;
    if (D.go) { inp.value = ''; go(D.go); }
    else if (D.show) { show[D.show] = !show[D.show]; if (!show.work) hush(); try { localStorage.setItem('vision-show', JSON.stringify(show)); } catch {} drawTop(); }
    else if (D.more) { const id = Number(D.more); openM.has(id) ? openM.delete(id) : openM.add(id); const m = msgs.find((x) => x.id === id), el = mk('div', '', msgHtml(m, false)).firstElementChild; b.closest('.vz-m').replaceWith(el); }
    else if (D.note) { const x = H.notifs().find((y) => y.id === Number(D.note)); if (!x) return; H.mark(x.id); if (x.office && x.emp && off(x.office)) go(`${x.office}/${x.emp}`); else H.open(x); }
    else if (D.task !== undefined) { const e = st && st.employees.find((x) => x.name === D.task); if (e) go(`${oid}/${e.id}`); }
    else switch (D.a) {
      case 'up': if (youOpen) setYou(false); lvl === 2 ? go(oid) : go(); break;
      case 'prev': step(-1); break; case 'next': step(1); break;
      case 'you': setYou(!youOpen); break; case 'later': at = (at + 1) % props.length; drawYou(true); break; case 'readall': news().forEach((x) => H.mark(x.id)); break;
      case 'menu': setMenu(menu.classList.contains('shut')); break; case 'exit': H.leave(lvl ? `#/office/${oid}` : '#/'); break;
      case 'full': document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {}); setMenu(false); break;
      case 'go': inp.value = '/'; inp.focus(); goSel = 0; drawGo(); sendable(); break;
      case 'chat': H.leave(`#/summoned/${oid}/${pid}`); break;
      case 'stop': b.disabled = true; try { await req(oid, `/api/employees/${pid}/stop`, 'POST', {}); H.toast(t('Stopped.')); } catch (e) { H.toast(e.message, 'error'); } b.disabled = false; break;
      case 'power': { const o = off(oid); b.disabled = true; try { await req(oid, '/api/office', 'POST', { open: !o.open }); await H.reload(); } catch (e) { H.toast(e.message, 'error'); } b.disabled = false; break; }
    }
  });
  q('form').addEventListener('submit', (ev) => { ev.preventDefault(); send(); });
  inp.addEventListener('input', () => { goSel = 0; drawGo(); sendable(); });
  inp.addEventListener('keydown', (ev) => { if (pop.dataset.m === 'g' && /^Arrow(Up|Down)$/.test(ev.key)) { ev.preventDefault(); goSel += ev.key === 'ArrowDown' ? 1 : -1; drawGo(); } });
  const onKey = (ev) => {
    if (ev.isComposing || document.querySelector('.modal-overlay.open')) return;
    if (ev.key === 'Escape') { ev.preventDefault(); if (document.activeElement === inp && !inp.value) inp.blur(); up(); sendable(); return; }
    if (ev.target.closest && ev.target.closest('input,textarea') || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.key === '/') { ev.preventDefault(); q('[data-a=go]').click(); } else if (lvl === 1 && ev.key === 'ArrowRight') step(1); else if (lvl === 1 && ev.key === 'ArrowLeft') step(-1);
  };
  let acc = 0, lock = 0, last = 0;
  const onWheel = (ev) => {   // pinch to go in and out, swipe sideways to the next office
    const now = Date.now(); if (ev.ctrlKey) ev.preventDefault(); if (ev.target.closest('.vz-side,.vz-pop')) return; if (now < lock) return; if (now - last > 250) acc = 0; last = now;
    if (ev.ctrlKey) { acc += ev.deltaY; if (acc < -18) { const n = ev.target.closest('.vz-n'); if (n) { n.firstChild.click(); lock = now + 900; } acc = 0; } else if (acc > 18) { if (lvl === 2) go(oid); else if (lvl) go(); lock = now + 900; acc = 0; } }
    else if (lvl === 1 && Math.abs(ev.deltaX) > Math.abs(ev.deltaY) * 1.5) { acc += ev.deltaX; if (Math.abs(acc) > 120) { step(acc > 0 ? 1 : -1); acc = 0; lock = now + 1000; } }
  };
  let pm = 0; const onMove = (ev) => { const n = performance.now(); if (n - pm < 120 || ev.pointerType !== 'mouse' || root.classList.contains('lite')) return; pm = n; sky.style.transform = `translate(${((.5 - ev.clientX / W) * 28).toFixed(1)}px,${((.5 - ev.clientY / Hh) * 16).toFixed(1)}px)`; };
  const size = () => { W = innerWidth; Hh = innerHeight; cv.width = W; cv.height = Hh; stars(); sides(); };
  function gauge() { let n = 0; const t0 = performance.now(), f = () => { n++; const d = performance.now() - t0; if (d < 1300) return requestAnimationFrame(f); if (on) root.classList.toggle('lite', n / d * 1000 < 34); }; requestAnimationFrame(f); }   // a busy or older computer gets the version without ornaments

  return {
    open() {
      if (on) return apply(); on = true; document.body.append(root); document.body.classList.add('vz-on'); W = innerWidth; Hh = innerHeight; paintSky(); clock(); drawMap(); size(); apply();
      requestAnimationFrame(() => { root.classList.add('in'); gauge(); }); addEventListener('keydown', onKey); addEventListener('resize', size); root.addEventListener('wheel', onWheel, { passive: false }); root.addEventListener('pointermove', onMove, { passive: true });
      timers = [setInterval(clock, 5000), setInterval(paintSky, 120000)];
    },
    close() {
      if (!on) return; on = false; youOpen = false; lvl = 0; oid = ''; pid = 0; st = null; root.dataset.l = 0; if (people) { people.remove(); people = null; } hush(); closeGo(); setMenu(false); sides(); beams = []; root.classList.remove('in'); root.remove(); document.body.classList.remove('vz-on');
      timers.forEach(clearInterval); removeEventListener('keydown', onKey); removeEventListener('resize', size); root.removeEventListener('wheel', onWheel); root.removeEventListener('pointermove', onMove); if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    },
    event, refresh,
  };
}
