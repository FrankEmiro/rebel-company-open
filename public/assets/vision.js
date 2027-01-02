// Vision: the same dashboard, lifted off the screen and bent around you. Nothing is redrawn: the real list, chat and board become glass panels on a curved wall,
// so everything keeps working. Two more panels stand further out: who is working right now, and what waits for you.
// Kept light on purpose: no live blur, only transform and opacity move, and the canvas draws only while a message is flying.
import { createMine } from './vision-mine.js';
import { createLook } from './vision-look.js';
const CSS = `
#vz-sky{position:fixed;inset:0;z-index:0;overflow:hidden;opacity:0;transition:opacity 1.1s ease;pointer-events:none;background:
 radial-gradient(60% 46% at 50% 34%,color-mix(in srgb,var(--accent) 26%,transparent),transparent 72%),linear-gradient(color-mix(in srgb,var(--accent) 16%,#060a14),color-mix(in srgb,var(--accent) 20%,#0d1524) 58%,color-mix(in srgb,var(--accent) 34%,#16233b) 80%,#080d18)}
[data-theme=light] #vz-sky{background:radial-gradient(58% 44% at 50% 30%,#fff,transparent 74%),linear-gradient(color-mix(in srgb,var(--accent) 12%,#c3dcf5),color-mix(in srgb,var(--accent) 5%,#e8f3fd) 56%,#fff 79%,color-mix(in srgb,var(--accent) 10%,#cfe2f5))}
#vz-sky i{position:absolute;display:block}
#vz-sky .st{inset:-10% -30%;opacity:.8;background:radial-gradient(1.2px 1.2px at 12% 18%,#fff,transparent),radial-gradient(1px 1px at 31% 44%,#fff,transparent),radial-gradient(1.4px 1.4px at 47% 9%,#fff,transparent),radial-gradient(1px 1px at 63% 29%,#fff,transparent),radial-gradient(1.3px 1.3px at 78% 14%,#fff,transparent),radial-gradient(1px 1px at 91% 51%,#fff,transparent),radial-gradient(1px 1px at 6% 62%,#fff,transparent);background-size:420px 340px}
[data-theme=light] #vz-sky .st{opacity:.7;background:radial-gradient(38% 9% at 22% 62%,#fff,transparent),radial-gradient(30% 7% at 74% 57%,#fff,transparent),radial-gradient(22% 6% at 50% 70%,#fff,transparent)}
#vz-sky .fl{left:50%;top:80%;width:240vw;height:120vw;margin-left:-120vw;border-radius:50%;background:radial-gradient(50% 50% at 50% 0,color-mix(in srgb,var(--accent) 30%,transparent),transparent 40%),linear-gradient(color-mix(in srgb,var(--accent) 22%,#0a1120),#060a14 24%);box-shadow:inset 0 2px 0 color-mix(in srgb,var(--accent) 60%,#fff),0 -20px 80px color-mix(in srgb,var(--accent) 40%,transparent)}
[data-theme=light] #vz-sky .fl{background:linear-gradient(#fff,color-mix(in srgb,var(--accent) 10%,#d5e6f7) 20%);box-shadow:inset 0 2px 0 #fff,0 -14px 70px #fff}
body.vz #vz-sky{opacity:.01}body.vz.vz-in #vz-sky{opacity:1}
body.vz{--glass:color-mix(in srgb,var(--surface) 58%,transparent);--rim:color-mix(in srgb,var(--text) 18%,transparent);--shine:rgba(255,255,255,.1);--lift:0 40px 70px -34px rgba(0,0,0,.6)}
[data-theme=light] body.vz,body.vz[data-theme=light]{--glass:color-mix(in srgb,var(--surface) 46%,transparent);--rim:#fff;--shine:rgba(255,255,255,.75);--lift:0 40px 70px -34px rgba(52,92,140,.45)}
body.vz #officeApp{position:relative;z-index:1;overflow:visible}
body.vz :is(#officeApp,.main,.work,.center){transform-style:preserve-3d;overflow:visible}
body.vz :is(.sidebar,.board,.topbar,.vz-far){transition:opacity .4s}
body.vz-move :is(.sidebar,.board,.topbar,.comp,.vz-far){will-change:transform}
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
@media(max-width:1100px){#btnVision{display:none!important}}

body.vz #projScreen::-webkit-scrollbar-corner,body.vz .scroll::-webkit-scrollbar-corner{background:transparent}
body.vz-in #projScreen{border-radius:26px;background:color-mix(in srgb,var(--surface) 46%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--text) 14%,transparent)}

/* one panel opened wide: more of it, and the others step back */
body.vz-wide :is(.sidebar,.board,.vz-far,.topbar):not(.vz-w){opacity:.22}
body.vz :is(.center,#projScreen)>*{transition:opacity .4s}body.vz-wide.vz-side :is(.center,#projScreen)>*{opacity:.22}
.board.vz-w:not(.folderview,.appsview) #tasks:not([hidden]){display:flex;gap:6px;align-items:flex-start}.board.vz-w #tasks>.tcol{display:block;flex:1 1 0;min-width:200px}.board.vz-w #tasks>.pjcard{flex:0 0 200px}.board.vz-w #tasks>.empty{flex:1}
.board.vz-w .task .nt:not(:empty){display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.sidebar.vz-w .sidebar-nav{display:block;columns:2;column-gap:10px}.sidebar.vz-w .navsec{margin-bottom:10px;break-inside:avoid}.sidebar.vz-w #offSection{break-inside:auto}
.vz-far.vz-w:not(.vz-file) .in{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));align-content:start;gap:2px 8px}.vz-far.vz-w .in>:is(h3,.vz-card,.vz-link){grid-column:1/-1;justify-self:start}.vz-far.vz-w .vz-card{width:100%}.vz-far.vz-w .vz-row .s{-webkit-line-clamp:5}
body.vz-wide.vz-book .center.vz-w{opacity:1}
/* the thing you pressed, in front of you */
#vz-veil{position:fixed;inset:0;z-index:58;background:color-mix(in srgb,var(--bg) 58%,transparent);opacity:0;transition:opacity .35s}#vz-veil.on{opacity:1}
#vz-sheet{position:fixed;z-index:59;left:50%;top:calc(50% - 22px);width:min(720px,calc(100vw - 80px));max-height:calc(100vh - 120px);translate:-50% -50%;display:flex;flex-direction:column;overflow:hidden;border-radius:28px;color:var(--text);font-size:14.5px;line-height:1.5;outline:0;background:linear-gradient(var(--shine),transparent 170px),color-mix(in srgb,var(--surface) 93%,transparent);box-shadow:inset 0 0 0 1px var(--rim),0 60px 120px -40px rgba(0,0,0,.6)}
#vz-sheet>header{display:flex;gap:14px;align-items:center;padding:22px 24px 14px}#vz-sheet>header>div:not(.face){flex:1;min-width:0}#vz-sheet h2{font-size:21px;line-height:1.25;font-weight:650;letter-spacing:-.015em;overflow-wrap:anywhere}#vz-sheet header p{color:var(--muted);font-size:13px}
#vz-sheet .x{width:36px;height:36px;border:0;border-radius:50%;background:color-mix(in srgb,var(--text) 8%,transparent);color:inherit;cursor:pointer;flex:none;align-self:flex-start}
#vz-sheet .bd{flex:1;min-height:0;overflow:auto;padding:2px 24px 20px;overscroll-behavior:contain}#vz-sheet h3{font-size:13px;font-weight:600;color:var(--muted);margin:18px 0 6px}
#vz-sheet .tx{white-space:pre-wrap;overflow-wrap:anywhere}#vz-sheet footer{display:flex;gap:8px;padding:12px 24px 20px;align-items:flex-end}#vz-sheet footer textarea{flex:1;min-height:44px;max-height:130px;resize:none;border-radius:22px;padding:11px 16px;font:inherit}
#vz-sheet footer .btn{min-height:44px;border-radius:22px;padding:0 18px;flex:none}
.vz-seg{display:flex;flex-wrap:wrap;gap:6px}.vz-seg button{border:0;border-radius:17px;min-height:34px;padding:0 14px;font:inherit;font-size:13.5px;cursor:pointer;color:inherit;background:color-mix(in srgb,var(--text) 8%,transparent)}.vz-seg button[aria-pressed=true]{background:var(--accent);color:var(--on-accent,#fff)}
#vz-sheet footer.vd{flex-wrap:wrap}#vz-sheet footer.vd .btn:not(.btn-primary){color:var(--text);background:color-mix(in srgb,var(--text) 8%,transparent)}#vz-sheet footer.vd textarea{flex:1 1 100%}#vz-sheet footer[hidden]{display:none}
.vz-ppl{display:flex;flex-wrap:wrap;gap:6px}.vz-ppl button{display:flex;gap:8px;align-items:center;padding:5px 14px 5px 6px;border:0;border-radius:22px;font:inherit;font-size:13.5px;color:inherit;cursor:pointer;background:color-mix(in srgb,var(--text) 6%,transparent)}.vz-ppl button:hover{background:color-mix(in srgb,var(--accent) 16%,transparent)}
#vz-orb em{position:absolute;right:-6px;top:-4px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;font:700 12px/20px inherit;font-style:normal;background:var(--warning);color:#1b1204}
#vz-dock button{white-space:nowrap}@media(max-width:1200px){#vz-dock [data-w] span{display:none}}
body.vz .center .row[data-fr]{cursor:pointer}body.vz .center:not(.vz-front) #apFrame iframe{pointer-events:none}
#vz-sheet select{font:inherit;padding:8px 12px;border-radius:14px;min-width:220px}
.vz-msg{margin:0 0 10px;padding:10px 14px;border-radius:18px 18px 18px 5px;background:color-mix(in srgb,var(--text) 6%,transparent);max-width:88%;width:fit-content;overflow-wrap:anywhere}.vz-msg.me{margin-left:auto;border-radius:18px 18px 5px 18px;background:var(--accent);color:var(--on-accent,#fff)}.vz-msg small{display:block;opacity:.65;font-size:11.5px}
/* one person's desk: what they are doing, the chat, what they made. With a file open the two stand like an open book */
body.vz-desk #props{display:none}body.vz-book .topbar{opacity:0;pointer-events:none}body.vz-desk :is(.sidebar,.board,#vz-now,#vz-you,#vz-orb){opacity:0!important;visibility:hidden;pointer-events:none}
.vz-far.out{opacity:0!important;visibility:hidden;pointer-events:none}#vz-dock button[hidden]{display:none}
.vz-far>header.p{display:flex;gap:12px;align-items:center}.vz-far>header.p>div:last-child{min-width:0}
.vz-live{margin:4px 8px 2px;padding:12px 14px;border-radius:16px;background:color-mix(in srgb,var(--accent) 13%,transparent);overflow-wrap:anywhere}.vz-live b{display:block;font-weight:600;font-size:14.5px}.vz-live .st+.st{margin-top:10px;padding-top:10px;border-top:1px solid var(--rim);color:var(--muted);font-size:13px}.vz-live time{font-size:11px;color:var(--muted);font-variant-numeric:tabular-nums}.vz-live p{margin:1px 0 0;line-height:1.45;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden}.vz-live .st:first-child p{font-size:14.5px;font-weight:500;-webkit-line-clamp:10}
.vz-ic{width:38px;height:38px;border-radius:11px;flex:none;display:grid;place-items:center;font-size:19px;color:var(--accent);background:color-mix(in srgb,var(--accent) 13%,transparent)}
.vz-row.ask .vz-ic{color:var(--warning);background:color-mix(in srgb,var(--warning) 18%,transparent)}
.vz-top{display:block;width:calc(100% - 16px);margin:4px 8px 8px;padding:0;border:0;border-radius:18px;overflow:hidden;text-align:left;font:inherit;color:inherit;cursor:pointer;background:color-mix(in srgb,var(--surface) 72%,transparent);box-shadow:inset 0 0 0 1px var(--rim)}.vz-top:hover{box-shadow:inset 0 0 0 1.5px var(--accent)}
.vz-top .pv{display:block;height:128px;overflow:hidden;padding:14px 16px 0;font-size:12.5px;line-height:1.5;color:var(--muted);-webkit-mask-image:linear-gradient(#000 55%,transparent);mask-image:linear-gradient(#000 55%,transparent)}.vz-top .pv.im{padding:0;-webkit-mask-image:none;mask-image:none;background-position:50% 20%;background-size:cover}.vz-top .pv.no{height:74px;display:grid;place-items:center;font-size:30px;color:var(--accent);padding:14px 0 0}
.vz-top .cap{display:block;padding:10px 16px 13px}.vz-top b{display:block;font-weight:600;overflow-wrap:anywhere}
.vz-file>header{display:flex;gap:10px;align-items:center;padding:14px 14px 10px 16px}.vz-file>header>div{flex:1;min-width:0}.vz-file>header h2{font-size:15.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vz-file .rb{width:36px;height:36px;border:0;border-radius:50%;background:color-mix(in srgb,var(--text) 8%,transparent);color:inherit;cursor:pointer;flex:none}.vz-file .rb:hover{background:color-mix(in srgb,var(--accent) 22%,transparent)}
.vz-file .in{overflow-anchor:none;padding:0;margin:0 10px 10px;border-radius:16px;background:color-mix(in srgb,var(--surface) 88%,transparent)}.vz-file .mdview,.vz-file pre{padding:20px 24px;margin:0}.vz-file pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px}
.vz-file .in>:is(img,video){display:block;max-width:100%;margin:auto}.vz-file .in>iframe{display:block;width:100%;height:100%;border:0;background:#fff}.vz-file .in>audio{display:block;width:calc(100% - 32px);margin:24px 16px}
.vz-file .none{display:grid;justify-items:center;gap:14px;text-align:center;padding:60px 24px;color:var(--muted)}.vz-file table{border-collapse:collapse;font-size:12.5px}.vz-file .csvw{overflow:auto;max-height:100%}.vz-file .csvw :is(td,th){padding:6px 10px;border-bottom:1px solid var(--border);text-align:left;white-space:nowrap}
.vz-new{animation:vznew 4s ease-out;border-radius:8px}@keyframes vznew{0%,35%{background:color-mix(in srgb,var(--accent) 26%,transparent)}100%{background:transparent}}@media(prefers-reduced-motion:reduce){.vz-new{animation:none;box-shadow:-3px 0 0 var(--accent)}}
#vz-sheet :is([data-cmd-run],[data-cmd-chat],[data-act=unfile]){display:none}#vz-sheet .vz-card{padding:0}
body.vz :is(.vz-cur,.vz-hand){outline:2.5px solid var(--accent)!important;outline-offset:-2.5px}
#vz-keys{position:fixed;right:14px;bottom:10px;z-index:50;box-sizing:border-box;max-width:calc(50vw - 352px);min-width:206px;display:flex;flex-wrap:wrap;gap:5px 12px;align-items:center;padding:7px 34px 7px 12px;border-radius:20px;font-size:12.5px;color:var(--text);background:color-mix(in srgb,var(--surface) 90%,transparent);box-shadow:inset 0 0 0 1px var(--rim),var(--lift);opacity:0;transition:opacity .5s .7s}body.vz-in #vz-keys{opacity:1}#vz-keys[hidden]{display:none}#vz-keys span{display:inline-flex;gap:3px;align-items:center;white-space:nowrap}
#vz-tipw{position:fixed;left:50%;bottom:58px;z-index:48;transform:translateX(-50%);display:flex;gap:6px;align-items:center;padding:4px 12px 4px 5px;border-radius:15px;font-size:12.5px;color:var(--text);background:color-mix(in srgb,var(--surface) 88%,transparent);box-shadow:inset 0 0 0 1px var(--rim),var(--lift);pointer-events:none;opacity:0;transition:opacity .4s}body.vz-in:not(.vz-wide,.vz-ed) #vz-tipw{opacity:1}
:is(#vz-keys,#vz-tipw) kbd{font:inherit;font-weight:650;min-width:21px;height:21px;line-height:20px;text-align:center;border-radius:6px;margin-right:2px;background:color-mix(in srgb,var(--text) 10%,transparent);box-shadow:inset 0 -2px 0 color-mix(in srgb,var(--text) 16%,transparent)}#vz-keys button{position:absolute;right:6px;top:7px;width:24px;height:24px;border:0;border-radius:50%;background:none;color:inherit;cursor:pointer}#vz-keys button:hover{background:color-mix(in srgb,var(--accent) 24%,transparent)}
#vz-dock button[aria-pressed=true]{background:var(--accent);color:var(--on-accent,#fff)}
#vz-sheet .hl{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:12px}#vz-sheet .hl li{display:flex;gap:12px;align-items:center;line-height:1.4}#vz-sheet .hl i{font-size:22px;flex:none;color:var(--accent)}#vz-sheet .hn{margin-top:16px;color:var(--muted);font-size:13.5px;line-height:1.45}
`;
const P = 1250, GAP = 20, SIDE = 330, NEAR_K = 1.4;   // distance of the eye, space between the panels, width of the two outer ones

export function createVision(H) {
  const { t, esc } = H, mk = (tag, id, cls, html = '') => { const e = document.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; e.innerHTML = html; return e; };
  if (!document.getElementById('vz-css')) { const s = mk('style', 'vz-css'); s.textContent = CSS; document.head.appendChild(s); }
  const I = (n) => `<i class="ph-bold ph-${n}" aria-hidden="true"></i>`, body = document.body, app = document.getElementById('officeApp'), $ = (s) => app.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const sky = mk('div', 'vz-sky', '', '<i class="st"></i><i class="fl"></i>'), cv = mk('canvas', 'vz-beam'), g = cv.getContext('2d');
  const now = mk('section', 'vz-now', 'vz-far'), you = mk('section', 'vz-you', 'vz-far'), orb = mk('button', 'vz-orb'), doing_ = mk('section', 'vz-doing', 'vz-far out'), made = mk('section', 'vz-made', 'vz-far out');
  now.setAttribute('aria-label', t('Right now')); you.setAttribute('aria-label', t('For you')); orb.type = 'button'; doing_.setAttribute('aria-label', t('At work')); made.setAttribute('aria-label', t('Files'));
  const dock = mk('nav', 'vz-dock', '', `<button data-k data-a="back" hidden>${I('arrow-left')}<span>${t('Everyone')}</span></button><button data-k data-s="1" hidden>${I('pulse')}<span>${t('At work')}</span></button><button data-w data-s="0">${I('pulse')}<span>${t('Right now')}</span></button><button data-a="offices" title="${t('Offices')}" aria-label="${t('Offices')}">${I('buildings')}</button><button data-w data-s="1" title="${t('List')}" aria-label="${t('List')}">${I('list')}</button><button data-s="2">${I('chat-circle')}<span>${t('Center')}</span></button><button data-k data-s="3" hidden>${I('files')}<span>${t('Files')}</span></button><button data-k data-a="more" hidden title="${t('Memory, permissions, model')}">${I('user-gear')}<span>${t('Profile')}</span></button>${[['board', 'chalkboard', t('Task board')], ['folders', 'folder', t('Folders')], ['apps', 'app-window', t('Apps')]].map(([v, i, x]) => `<button data-w data-s="3" data-v="${v}" title="${x}" aria-label="${x}">${I(i)}${v === 'apps' ? '<em hidden></em>' : ''}</button>`).join('')}<button data-w data-s="4">${I('hand-palm')}<span>${t('For you')}</span><em hidden></em></button><button data-a="wide" title="${t('Enlarge this panel')}" aria-label="${t('Enlarge this panel')}">${I('frame-corners')}</button><button data-a="hand" aria-pressed="false" title="${t('Use your hand (camera)')}" aria-label="${t('Use your hand (camera)')}">${I('hand-pointing')}</button><button data-a="full" title="${t('Full screen')}" aria-label="${t('Full screen')}">${I('arrows-out')}</button><button data-a="keys" aria-pressed="false" title="${t('Keyboard keys')}" aria-label="${t('Keyboard keys')}">${I('keyboard')}</button><button data-a="exit" title="${t('Back to the normal view')}" aria-label="${t('Back to the normal view')}">${I('x')}</button>`);
  dock.setAttribute('aria-label', t('Look around'));
  const leg = mk('aside', 'vz-keys', '', `${[['← →', t('look around')], ['↑ ↓', t('choose')], ['W', t('opens')], ['S', t('goes back')], ['O', t('offices')], ['M', t('microphone')]].map(([k, x]) => `<span>${k.split(' ').map((y) => `<kbd>${y}</kbd>`).join('')}${x}</span>`).join('')}<button type="button" title="${t('Hide the keys')}" aria-label="${t('Hide the keys')}">${I('x')}</button>`); leg.setAttribute('aria-label', t('Keyboard keys'));
  function legend(v, save = true) { leg.hidden = !v; dock.querySelector('[data-a=keys]').setAttribute('aria-pressed', v); if (save) try { localStorage.setItem('vision-legend', v ? '1' : '0'); } catch {} }   // shown until you hide it
  leg.querySelector('button').onclick = () => legend(false);
  const tip = mk('div', 'vz-tipw', '', `<kbd>W</kbd>${t('to go in')}`); let wUsed = 0; try { wUsed = Number(localStorage.getItem('vision-w')) || 0; } catch {}   // a small reminder, gone after the first three times
  function tipUsed() { if (wUsed > 2) return; wUsed++; try { localStorage.setItem('vision-w', wUsed); } catch {} if (wUsed > 2) tip.remove(); }
  let desk = null;   // the person whose desk is open: { o, id, file }
  let on = false, busy = 0, want = 2, wide = -1, W = 0, Hh = 0, ro = null;

  // ── the wall: each panel is hinged to the one before it ──
  const vis = (e) => !!e && e.offsetWidth > 0;
  function box(e) { let x = 0, y = 0, n = e; while (n && n !== app) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: e.offsetWidth, h: e.offsetHeight }; }
  const FLAT = 'translate3d(0px,0px,0px) rotateX(0deg) rotateY(0deg) scale(1)';
  const T = (x, y, z, rx, ry, k = 1) => `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${k.toFixed(3)})`;
  const scene = (a, x, y, z) => `perspective(${P}px) translate3d(0px,0px,${P}px) rotateY(${a.toFixed(2)}deg) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${(z - P).toFixed(1)}px)`;
  // CAM: for every panel, where you stand to see it straight. PAN: the panels, from far left to far right (missing when hidden)
  let CAM = [], PAN = [];
  const flex = (e, w) => { const s = e.matches('.sidebar') ? 'marginRight' : 'marginLeft'; e.style.width = e.style[s] = ''; if (w) { const d = w - e.offsetWidth; if (d > 0) { e.style.width = `${w}px`; e.style[s] = `${-d}px`; } } };   // wider without pushing the chat
  // Up close: the chat gets lower, so it can come nearer and still fit the window. It keeps its bottom edge, and what you were reading stays where it was
  const upClose = () => wide === 2 && vis($('.center')) && vis($('#body'));
  function tight(h) { const e = $('.center'), v = h ? `${Math.round(h)}px` : ''; if (e.style.height === v) return; const b = $('#body'), y = b.scrollTop, o = b.clientHeight; e.style.height = v; e.style.alignSelf = h ? 'flex-end' : ''; if (vis(b)) b.scrollTop = y + o - b.clientHeight; }
  function plan() {   // where everything stands, from the flat layout
    const mid = [$('.center'), $('#projScreen')].find(vis), out = []; if (!mid) return out;
    const near = upClose(), nk = near ? Math.min(NEAR_K, (W - 60) / mid.offsetWidth) : 1; tight(0); const c = box(mid), nh = Math.min(c.h, (Hh - 84) / nk); if (near) tight(nh);
    const side = $('.sidebar'), board = $('.board'), bar = $('.topbar'), comp = $('.comp'), fh = Math.min(c.h, 620);
    for (const [f, i] of [[now, 0], [you, 4]]) { f.style.width = `${wide === i ? Math.min(900, W - 140) : SIDE}px`; f.style.height = `${fh}px`; f.style.top = `${c.y + (c.h - fh) / 2}px`; }
    const book = desk && desk.file, dl = desk && desk.left && !book, dr = desk && (desk.right || book), fk = book && wide === 3 ? NEAR_K : 1, fw = Math.min(/\.(md|markdown|txt)$/i.test(book ? desk.file.name : '') ? 780 : 1300, (W - 60) / fk), fileH = (Hh - 84) / fk, dw = fk > 1 ? fw : Math.max(460, Math.min(680, W * .42));
    const under = desk && dl && !book && wide < 0 ? Math.max(0, lk.space - (Hh - 84 - c.h) / 2 - 40) : 0;   // the live view stands below the steps
    if (desk) for (const [f, i] of [[doing_, 1], [made, 3]]) { f.style.width = `${i === 3 && book ? dw : wide === i ? Math.min(900, W - 140) : 304}px`; const h = i === 3 && fk > 1 ? fileH : i === 1 ? Math.max(220, c.h - under) : c.h; f.style.height = `${h}px`; f.style.top = `${i === 1 ? c.y : c.y + (c.h - h) / 2}px`; f.classList.toggle('out', i === 1 ? !dl : !dr); }
    const depth = Math.max(190, (c.w - 760) * .6);
    const stand = (x, y, z, a, k) => { const r = a * Math.PI / 180, d = P / k; return { a, x: W / 2 - x + Math.sin(r) * d, y: Hh / 2 - y - 24 / k, z: P - z - Math.cos(r) * d }; };   // in front of (x,y,z), looking straight at it, at scale k
    const fit = (w, h, max) => Math.min(max, (Hh - 84) / h, (W - 90) / w);
    CAM = []; PAN = (desk ? [null, dl && doing_, mid, dr && made, null] : [now, side, mid, board, you]).map((e) => (vis(e) ? e : null));
    CAM[2] = near ? stand(c.x + c.w / 2, c.y + c.h - nh / 2, 0, 0, nk) : wide === 2 ? stand(c.x + c.w / 2, c.y + c.h / 2, 0, 0, fit(c.w, c.h, 1.15)) : { a: 0, x: W / 2 - (c.x + c.w / 2), y: Hh / 2 - (c.y - 36 + c.h / 2) - 2, z: -depth };
    const wall = (list, s) => {   // s: 1 to the right, -1 to the left. The list runs the full height: a little smaller, so its top clears the bar
      let px = s > 0 ? c.x + c.w + GAP : c.x - GAP, pz = 0, a = 34;
      list.forEach((e, i) => {
        const at = 2 + s * (i + 1); if (!vis(e)) { CAM[at] = CAM[at - s]; return; }
        const b = box(e), r = a * Math.PI / 180, x0 = s > 0 ? b.x : b.x + b.w, k = e === side ? 1 - 74 / b.h : 1, w = b.w * k, h = b.h * k; e.style.transformOrigin = `${s > 0 ? 0 : 100}% ${k < 1 ? 100 : 50}%`;
        out.push([e, T(px - x0, 0, pz, 0, -s * a, k)]);
        CAM[at] = stand(px + s * w / 2 * Math.cos(r), k < 1 ? b.y + b.h - h / 2 : b.y + b.h / 2, pz + w / 2 * Math.sin(r), s * a, fit(w, h, wide === at ? 1.05 : 1));
        px += s * (w + GAP) * Math.cos(r); pz += (w + GAP) * Math.sin(r); a += 31;
      });
    };
    if (book) {   // chat and file side by side, straight in front of you: they are there to be read
      const A = 0, r = 2 * A * Math.PI / 180, x0 = c.x + c.w + GAP * .7, tot = x0 - c.x + dw * Math.cos(r); made.style.transformOrigin = '0 50%'; out.push([made, T(x0, 0, 0, 0, -2 * A)]);
      CAM = Array(5).fill(near ? CAM[2] : fk > 1 ? stand(x0 + dw / 2 * Math.cos(r), c.y + c.h / 2, dw / 2 * Math.sin(r), 2 * A, fk) : stand(c.x + tot / 2, c.y + c.h / 2, dw * Math.sin(r) * .35, A, fit(tot + 40, c.h, 1)));
    } else if (desk) { wall([PAN[1], null], -1); wall([PAN[3], null], 1); }
    else { wall([side, now], -1); wall([board, you], 1); }
    if (vis(bar)) { const b = box(bar); bar.style.transformOrigin = '50% 100%'; out.push([bar, T(c.x + c.w / 2 - b.x - b.w / 2, -12, 34, -14, 0)]); }
    $('.center').style.setProperty('--vz-comp', vis(comp) ? `${comp.offsetHeight}px` : '14px');
    if (vis(comp)) { comp.style.transformOrigin = '50% 0'; out.push([comp, FLAT]); }
    orb.style.transformOrigin = '50% 50%'; out.push([orb, T(c.x + c.w / 2 - 27, c.y - 64 - 41, 40, 0, 0)]);
    return out;
  }
  const eye = () => { const v = Math.max(0, Math.min(4, want)), i = Math.min(3, Math.floor(v)), f = v - i, A = CAM[i], B = CAM[i + 1], m = (k) => A[k] + (B[k] - A[k]) * f; return { a: m('a') + (want - v) * 25, x: m('x'), y: m('y'), z: m('z') }; };
  const look = () => { if (!CAM.length) return; const c = eye(); app.style.transform = scene(c.a, c.x, c.y, c.z); sky.firstChild.style.transform = `translateX(${(-c.a * 7).toFixed(1)}px)`; sky.lastChild.style.transform = `translateX(${(-c.a * 11).toFixed(1)}px)`; };
  function place() { if (!on || busy) return; if (mine.on) return mine.lay(); const r = still; still = false; laid = plan(); for (const [e, m] of laid) e.style.transform = m; look(); if (r) rest(); }
  // Sharp text. Inside a perspective the browser draws the letters at a whole size and then stretches the picture: soft at 87% or 140%. So the 3D is on the
  // whole room only while something moves. Once still, each panel gets the very same place on its own, and the ones you face become plain flat pages, redrawn at their true size.
  let mv = 0, mvEnd = 0, still = false, laid = [], room = '';
  function rest() {
    if (!on || busy || still || !laid.length || !PAN[at()]) return;
    const D = (x, y, z = 0) => new DOMMatrix().translate(x, y, z), cx = app.offsetWidth / 2, cy = app.offsetHeight / 2, S = D(cx, cy).multiply(new DOMMatrix(app.style.transform)).multiply(D(-cx, -cy)), mid = $('.center');
    const spot = (e, m) => { const b = box(e), o = getComputedStyle(e).transformOrigin.split(' ').map(parseFloat); return { q: [b.x + o[0], b.y + o[1]], o, G: S.multiply(D(b.x + o[0], b.y + o[1])).multiply(new DOMMatrix(m)) }; };
    const straight = (G) => Math.abs(G.m14) + Math.abs(G.m24) < 1e-6 && Math.abs(G.m13) + Math.abs(G.m23) < 1e-4;
    const f = PAN[at()], fm = (laid.find(([e]) => e === f) || [0, FLAT])[1], F = spot(f, fm).G; if (!straight(F)) return;   // stopped halfway: it stays as it is
    const zf = F.m43 / F.m44, out = []; let C = null;
    const settle = (e, m) => {
      const { q, o, G } = spot(e, m), z = G.m43 / G.m44 - zf; let N = D(0, 0, -zf).multiply(G);
      if (straight(G) && Math.abs(z) < .5) { let k = G.m11 / G.m44; if (Math.abs(k - 1) < .006) k = 1; N = new DOMMatrix([k, 0, 0, k, Math.round(G.m41 / G.m44 - k * o[0]) + k * o[0], Math.round(G.m42 / G.m44 - k * o[1]) + k * o[1]]); }
      return { N, back: D(-q[0], -q[1]), q };
    };
    if (vis(mid)) { const c = settle(mid, FLAT); C = D(0, 0).multiply(c.N).multiply(c.back); out.push([mid, c.back.multiply(c.N)]); }
    for (const [e, m] of laid) { if (!vis(e)) continue; if (C && mid.contains(e)) { if (m !== FLAT) { const c = settle(e, m); out.push([e, c.back.multiply(C.inverse()).multiply(c.N)]); } continue; } const c = settle(e, m); out.push([e, c.back.multiply(c.N)]); }
    if (!C && f.id === 'projScreen') { const c = settle(f, FLAT); out.push([f, c.back.multiply(c.N)]); }
    still = true; room = app.style.transform; app.style.transition = 'none'; app.style.transform = 'translate(0px,0px)';
    for (const [e, m] of out) { e.style.transition = ''; e.style.transform = m.toString(); }
  }
  function wake() {   // back to one room, in the same place, before anything moves
    if (!still) return; still = false; const all = [app, $('.center'), $('#projScreen'), ...laid.map(([e]) => e)].filter(Boolean);
    all.forEach((e) => { e.style.transition = 'none'; }); app.style.transform = room; [$('.center'), $('#projScreen')].forEach((e) => { if (e) e.style.transform = ''; }); for (const [e, m] of laid) e.style.transform = m;
    all.forEach((e) => getComputedStyle(e).transform); all.forEach((e) => { e.style.transition = ''; });
  }
  const moving = (ms, set) => { wake(); body.classList.add('vz-move'); clearTimeout(mv); mvEnd = set ? performance.now() + ms : Math.max(mvEnd, performance.now() + ms); mv = setTimeout(() => { body.classList.remove('vz-move'); rest(); }, mvEnd - performance.now()); };
  const glide = (ms) => { const tr = calm.matches ? 'none' : `transform ${ms}ms ${ms > 300 ? 'cubic-bezier(.25,.9,.25,1)' : 'ease-out'}`; [app, sky.firstChild, sky.lastChild].forEach((e) => { e.style.transition = tr; }); };
  function turn(v, ms = 850) {   // want: 0 far left … 2 the center … 4 far right. The browser glides there by itself, off the main thread: smooth even while the page is busy
    const lo = PAN.findIndex(Boolean), hi = 4 - [...PAN].reverse().findIndex(Boolean); want = Math.max(lo - .12, Math.min(hi + .12, v)); marks(); if (busy) return; lk.follow(want, ms); moving(ms + 80); glide(ms); look();
  }
  const at = () => { let b = 2; PAN.forEach((e, i) => { if (e && Math.abs(i - want) < Math.abs(b - want)) b = i; }); return b; }, stop = at;
  let front = 2;
  function toStop(i) {
    if (mine.on) return; if (desk && desk.file) { front = 2; return turn(2); }   // chat and file are both in front
    i = Math.max(0, Math.min(4, i)); if (!PAN[i]) i = i > 2 ? (PAN[3] ? 3 : 2) : (PAN[1] ? 1 : 2);
    if (wide >= 0 && wide !== i) widen(-1);
    const from = front; front = i; turn(i);
    if (from !== i && !calm.matches && !busy) { const s = Math.sign(i - from) * (i === 2 ? .45 : 1); PAN[i].animate([[14, 0], [14, .1], [-3.2, .55], [1, .78], [0, 1]].map(([d, offset]) => ({ transform: `rotateY(${d * s}deg)`, offset, easing: 'ease-in-out' })), { duration: 1500, composite: 'add' }); moving(1600); }   // the panel turns to you a moment after you do, sways once and rests
  }
  const step = (d) => { if (mine.on) return mine.step(d); if (desk && desk.file && wide >= 0) return widen(d < 0 ? 2 : 3); let i = at() + d; while (i > 0 && i < 4 && !PAN[i]) i += d; toStop(PAN[i] ? i : at()); };
  function marks() { lk.draw(); const s = at(); body.classList.toggle('vz-book', !!(desk && desk.file)); dock.querySelectorAll('[data-k],[data-w]').forEach((b) => { b.hidden = !!desk !== ('k' in b.dataset) || (desk && b.dataset.s && !PAN[b.dataset.s]) || (b.dataset.v === 'apps' && $('#bvApps').hidden) || mine.on; }); dock.querySelector('[data-s="2"]').hidden = mine.on; const ab = $('#apBadge'), ae = dock.querySelector('[data-v=apps] em'); ae.hidden = ab.hidden; ae.textContent = ab.textContent; dock.querySelectorAll('[data-s]').forEach((b) => b.setAttribute('aria-current', Number(b.dataset.s) === s && (!b.dataset.v || b.dataset.v === viewOf()))); dock.querySelector('[data-a=wide]').setAttribute('aria-pressed', wide >= 0); app.querySelectorAll('.vz-front').forEach((e) => e !== PAN[s] && e.classList.remove('vz-front')); if (PAN[s]) PAN[s].classList.add('vz-front'); }
  function flow(skip) {   // everything glides to its new place
    moving(780); const parts = laid = plan(); glide(700);
    for (const [x, m] of parts) { if (!calm.matches && !(Array.isArray(skip) ? skip.includes(x) : x === skip)) x.style.transition = 'transform .7s cubic-bezier(.25,.9,.25,1),opacity .4s'; x.style.transform = m; } setTimeout(() => { if (on && !busy) parts.forEach(([x]) => { x.style.transition = ''; }); }, 760);
    look(); marks(); lk.follow(want, 700);
  }
  // ── the right panel: board, folders or apps, the same three tabs of the normal view ──
  const viewOf = () => { const b = $('.board'); return b.matches('.appsview') ? 'apps' : b.matches('.folderview') ? 'folders' : 'board'; }, boardW = (e) => (viewOf() === 'board' ? Math.min(W - 120, Math.max(620, e.querySelectorAll('.tcol').length * 235 + 30)) : 620);
  let seenView = '';
  function view() { if (!on || mine.on) return; const v = viewOf(), b = $('.board'), same = v === seenView; seenView = v; if (!same && !busy && PAN[wide] === b) { flex(b, boardW(b)); flow(); } else marks(); }   // the page changed tab, or something waits in the apps
  function front_() { if (!on || busy) return; if (mine.on) { if (mine.has('chat')) return mine.pulse('chat'); mine.go(''); } if (desk) undesk(); if (wide >= 0) widen(-1); toStop(2); }   // an app opened in the center: you turn to it
  const appOpen = () => !desk && H.sel().tab === 'apps' && vis($('#apps'));
  // ── a panel opened wide ──
  function widen(i) {
    if (i === wide || busy || mine.on) return; const doc = desk && desk.file && made.querySelector('.in'), top = doc && [...doc.querySelectorAll('.mdview>*')].find((x) => x.offsetTop + x.offsetHeight > doc.scrollTop), y0 = top && top.offsetTop; const was = PAN[wide], e = PAN[i], w0 = e ? e.offsetWidth : 0;
    if (was) { was.classList.remove('vz-w'); if (was.matches('.board,.sidebar')) flex(was); }
    wide = e ? i : -1; body.classList.toggle('vz-wide', wide >= 0); body.classList.toggle('vz-side', wide >= 0 && wide !== 2);
    if (e) { e.classList.add('vz-w'); if (e.matches('.board')) flex(e, boardW(e)); if (e.matches('.sidebar')) flex(e, 620); }
    flow(e); if (top) doc.scrollTop += top.offsetTop - y0;   // the lines are longer or shorter now: the same paragraph stays under your eyes
    if (e && i !== 2 && !calm.matches) { const c = `${((1 - w0 / e.offsetWidth) * 100).toFixed(1)}%`; e.animate([{ clipPath: i > 2 ? `inset(0 ${c} 0 0 round 24px)` : `inset(0 0 0 ${c} round 24px)` }, { clipPath: 'inset(0 0 0 0 round 24px)' }], { duration: 620, easing: 'cubic-bezier(.25,.9,.25,1)' }); }   // the glass slides open from its hinge
  }

  // ── from flat to round, and back ──
  function morph(open) {
    const D = calm.matches ? 1 : open ? 1700 : 950; moving(D + 300, true); const parts = laid = plan(); const M = CAM[2], e0 = eye(), end = scene(0, M.x, M.y, M.z), flat = scene(0, 0, 0, 0), E = 'cubic-bezier(.3,0,.1,1)', jobs = [];
    const run = (e, k, o) => { const a = e.animate(k, { duration: D, easing: E, fill: 'both', ...o }); jobs.push(a); return a; };
    const from = app.style.transform || flat;
    run(app, open ? [{ transform: flat }, { transform: scene(0, M.x * .5, M.y * .5, M.z - 230), offset: .42 }, { transform: end }] : [{ transform: from }, { transform: scene(e0.a * .3, M.x * .5, M.y * .5, M.z - 120), offset: .5 }, { transform: flat }]);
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
    const g0 = l.find((o) => o.company), d = g0 && lead(g0), k = d ? `${d.id}${d.name}${d.avatar}` : ''; const nn = d ? offs().reduce((a, o) => a + (o.proposals || 0), 0) + peer().length + jobsSince(awayAt()).length : 0, kk = `${k}/${nn}`; if (orb.dataset.k !== kk) { orb.dataset.k = kk; orb.innerHTML = d ? `${H.face(d, 40, false)}${nn ? `<em>${nn > 99 ? '99+' : nn}</em>` : ''}` : ''; orb.title = d ? t('While you were away') : ''; orb.setAttribute('aria-label', orb.title); orb.dataset.go = d ? `${g0.id}/${d.id}` : ''; }
  }
  let props = [], seq = 0, cur = 0, key = '', holding = false;
  const peer = () => H.notifs().filter((x) => !x.read && x.kind === 'decide' && x.type !== 'proposal'), news = () => H.notifs().filter((x) => !x.read && x.kind !== 'decide');
  async function loadYou(force) {
    const my = ++seq, out = [];
    await Promise.all(offs().filter((o) => o.proposals).map(async (o) => { try { const s = await req(o.id, '/api/state'); s.proposals.forEach((p) => out.push({ o, s, p })); } catch {} }));
    if (my !== seq || !on) return; out.sort((a, b) => (a.p.ts < b.p.ts ? -1 : 1)); props = out; drawYou(force); if (sheet && sheet.draw) sheet.draw();
  }
  function drawYou(force) {
    const n = offs().reduce((a, o) => a + (o.proposals || 0), 0) + peer().length, em = dock.querySelector('[data-s="4"] em'); em.hidden = !n; em.textContent = n;
    const k = JSON.stringify([props.map((x) => [x.o.id, x.p.id]), cur, H.notifs().filter((x) => !x.read).map((x) => x.id)]); if ((!force && k === key) || holding || (you.contains(document.activeElement) && document.activeElement.matches('input'))) return; key = k;
    if (cur >= props.length) cur = 0; const c = props[cur], nw = news();
    const row = (x) => { const o = off(x.office), e = o && (o.team || []).find((y) => y.id === x.emp); return `<button class="vz-row" data-note="${x.id}">${e ? H.face(e, 38, false) : ''}<div><b>${esc(x.title)}</b><span class="s">${esc(plain(x.body))}</span></div></button>`; };
    you.innerHTML = `<header><h2>${c ? t('Waiting for you') : t('For you')}</h2><p>${c ? `${esc(c.o.name)}${props.length > 1 ? ` · ${t('{i} of {n}', { i: cur + 1, n: props.length })} <button class="vz-link" data-a="later">${t('Next one')}</button>` : ''}` : t('Nothing to decide')}</p></header><div class="in">${c ? `<div class="vz-card">${H.propCard(c.s, c.p)}</div>` : ''}${peer().map(row).join('')}${nw.length ? `<h3>${t('Finished for you')}</h3>${nw.slice(0, 12).map(row).join('')}<button class="vz-link" data-a="readall">${t('Mark all as read')}</button>` : ''}</div>`;
    wire(you, c);
  }
  function wire(box, c) {
    const ok = box.querySelector('[data-pa=approve]'); if (ok) { ok.classList.add('hold'); ok.innerHTML = `<i></i><span>${t('Hold to approve')}</span>`; hold(ok, () => settle(c, 'approve', box)); }
    const no = box.querySelector('[data-pa=reject]'); if (no) no.onclick = () => settle(c, 'reject', box);
  }
  function hold(b, done) {
    let tm = 0; const up = () => { clearTimeout(tm); tm = 0; holding = false; b.classList.remove('dn'); }, dn = () => { if (tm || b.disabled) return; holding = true; b.classList.add('dn'); tm = setTimeout(() => { up(); done(); }, 800); };
    b.onpointerdown = (e) => { if (e.button === 0) dn(); }; b.onpointerup = b.onpointerleave = b.onpointercancel = b.onblur = up; b.oncontextmenu = (e) => e.preventDefault();
    b.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) dn(); } }; b.onkeyup = up;
  }
  async function settle(c, what, box) {
    const card = box.querySelector('.vz-card'), pp = card.querySelector('input.pp'), body = {};
    if (c.p.kind === 'plan') { body.steps = [...card.querySelectorAll('input[type=checkbox]')].filter((x) => x.checked).map((x) => Number(x.dataset.i)); if (what === 'approve' && !body.steps.length) return H.toast(t('Select at least one step.'), 'error'); }
    if (pp && what === 'approve') { if (!pp.value) { pp.focus(); return H.toast(t('Enter the key passphrase.'), 'error'); } body.passphrase = pp.value; }
    const bs = card.querySelectorAll('button'); bs.forEach((x) => { x.disabled = true; });
    try { await req(c.o.id, `/api/proposals/${c.p.id}/${what}`, 'POST', body); } catch (e) { bs.forEach((x) => { x.disabled = false; }); if (pp) pp.value = ''; return H.toast(e.message, 'error'); }
    body.passphrase = ''; if (pp) pp.value = '';
    card.classList.add('go'); beam(mid(card), mid(orb), what === 'approve' ? '#5fd39a' : '#ff9a8a'); H.toast(what === 'approve' ? t('Approved and applied (takes effect at the next wake-up).') : t('Rejected.'), 'ok');
    setTimeout(async () => { if (sheet && sheet.dec) shut(); await H.reload(); loadYou(true); }, 420);
  }

  // ── messages in the air: from person to person, through the Director's light when one of them is not on the wall ──
  let beams = [], br = 0; const seen = new Map();
  const mid = (e) => { if (!e || (mine.on && getComputedStyle(e).visibility === 'hidden')) return null; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return r.width && x > -80 && x < W + 80 && y > 0 && y < Hh ? [x, y] : null; };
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
    if (!on) return; mine.soon(); const o = off(d.office); if (o) fresh(o.id);
    if (d.type === 'employee' && d.activity && o) { const e = (o.team || []).find((x) => x.id === d.id); if (e) { const h = human(d.activity); e.working = true; doing.set(`${o.id}/${e.id}`, h); later(); } }
    if (desk && o && o.id === desk.o) deskSoon();
    if (d.type === 'message' && d.message && o) {
      const m = d.message, side = (n) => { const i = String(n).lastIndexOf('@'); return i > 0 ? [n.slice(i + 1), n.slice(0, i)] : [o.id, n]; }, [fo, fn] = side(m.from_name), [ot, tn] = side(m.to_name), k = `${fo}/${fn}>${ot}/${tn}${String(m.text).slice(0, 60)}`, ts = Date.now();
      for (const [x, y] of seen) if (ts - y > 6000) seen.delete(x);
      if (fn !== 'sistema' && !seen.has(k)) { seen.set(k, ts); beam(spot(fo, fn), spot(ot, tn), (off(fo) || o).color || '#8fb4ff'); }   // mail between offices is written in both: shown once
    }
  }
  function refresh() { if (!on || busy) return; deskCheck(); lk.draw(); drawNow(); loadYou(); mine.soon(); }
  let deb2 = 0;
  const fresh = (o) => { if (!sheet || !sheet.load || sheet.office !== o) return; clearTimeout(deb2); deb2 = setTimeout(() => { if (sheet && sheet.load) sheet.load(); }, 700); };

  // ── hands ──
  function onClick(ev) {
    const b = ev.target.closest('button,a'); if (!b) return;
    if (b.closest('.vz-card') && b.matches('a.fref,[data-cmd-run],[data-cmd-chat]')) { ev.stopPropagation(); ev.preventDefault(); if (props[cur]) H.leave(`#/office/${props[cur].o.id}`); toStop(2); return; }   // files and commands belong to the office they come from
    const D = b.dataset;
    if (D.go) { const [o, e] = D.go.split('/'); if (b === orb) away(b, true); else person(o, Number(e), b); }
    else if (D.off) office(D.off, b);
    else if (D.note) { const x = H.notifs().find((y) => y.id === Number(D.note)); if (!x) return; H.mark(x.id); if (x.office && x.emp && off(x.office)) sit(x.office, x.emp); else { H.open(x); toStop(2); } }
    else if (D.f) goFile(H.here(), Number(D.e2), D.f);
    else if (D.file) openFile(D.file);
    else if (D.job) { const x = H.state().tasks.find((y) => y.id === Number(D.job)); if (x) task(b, { t: x, office: desk.o, who: H.state().employees.find((y) => y.name === x.assignee) }); }
    else if (D.ask) { const st = H.state(), p = st.proposals.find((y) => y.id === Number(D.ask)); if (p) decision({ o: off(desk.o), s: st, p }, b); }
    else if (D.fr) { const e = H.state().employees.find((y) => y.id === desk.id); if (e) exchange(desk.o, D.fr, e.name, b); }
    else if (D.a === 'back') undesk();
    else if (D.a === 'offices') offices_(b);
    else if (D.a === 'more') H.profile();
    else if (D.a === 'list') closeFile();
    else if (D.a === 'ext') req(desk.o, '/api/open-file', 'POST', { path: desk.file.path, emp: desk.id, tree: true, reveal: b.dataset.rv === '1' }).then(() => H.toast(t('File opened.'), 'ok'), fail);
    else if (D.s) { if (desk && desk.file) closeFile(); if (D.v) { H.board(D.v); place(); } toStop(Number(D.s)); }
    else if (D.a === 'later') { cur = (cur + 1) % props.length; drawYou(true); }
    else if (D.a === 'readall') { news().forEach((x) => H.mark(x.id)); drawYou(); }
    else if (D.a === 'wide') mine.on ? mine.wide() : widen(wide >= 0 ? -1 : desk && desk.file ? 3 : at());
    else if (D.a === 'hand') handSet(b);
    else if (D.a === 'keys') legend(leg.hidden);
    else if (D.a === 'exit') H.exit();
    else if (D.a === 'full') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
  }
  [now, you, orb, dock, doing_, made].forEach((e) => e.addEventListener('click', onClick));
  const typing = (e) => e && e.closest && e.closest('input,textarea,select,[contenteditable=true]');
  let busyUi = false;   // something was open in front when the key went down: Esc closes that, not Vision
  const onKeyFirst = (ev) => { if (mine.editing && ev.key === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); mine.cancel(); return; } if (sheet && ev.key === 'Escape' && !document.querySelector('.modal-overlay.open')) { ev.preventDefault(); ev.stopImmediatePropagation(); shut(); return; } busyUi = !!document.querySelector('.modal-overlay.open,#wall:not([hidden]),.radial.open,.pmenu'); };
  // ── keys: ← → look around, ↑ ↓ choose, W goes in, S comes back. A and D do the same as ← and → ──
  let kb = false, pick = null, roll = null;   // kb: moving with the keys. pick: the thing chosen with ↑ ↓ { e, k, box }
  const PICK = '.vz-row:not(:disabled),.vz-top,.vz-card,.nav-item,.task,.pjcard,.row[data-fr],[data-j],.bvtab,.fdrow,.apr', INSIDE = '.bd .vz-row,.bd .vz-ppl button,.bd .vz-link,.bd a.fref,footer :is([data-enter],[data-dir],[data-chat])';   // in a card, only what leads somewhere: approving, rejecting and changing a status stay with the hand
  const pane = () => (sheet ? sheet.el : mine.on ? mine.pane() : desk && desk.file ? (wide === 2 ? PAN[2] : made) : PAN[at()]), things = (b) => (b === made && desk && desk.file ? [] : [...b.querySelectorAll(sheet ? INSIDE : PICK)].filter((e) => e.offsetWidth && e.offsetHeight && !e.matches('.bvtab:not(.on)')));   // the three tabs count as one: ← → change them
  const name_ = (e) => JSON.stringify(e.dataset) + e.id, eyes = new MutationObserver(() => {   // the panel was redrawn: the same thing stays chosen
    if (!pick) return; if (!pick.box.isConnected) return choose(null); if (!pick.e.isConnected) { const e = things(pick.box).find((x) => name_(x) === pick.k); if (!e) return choose(null); pick.e = e; } if (!pick.e.classList.contains('vz-cur')) pick.e.classList.add('vz-cur');
  });
  function choose(e, box) {
    eyes.disconnect(); leg.firstChild.lastChild.data = e && e.matches('.bvtab') ? t('change tab') : t('look around'); if (pick) pick.e.classList.remove('vz-cur'); pick = e ? { e, k: name_(e), box } : null; if (!e) return; e.classList.add('vz-cur'); eyes.observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    if (e.matches('button,a')) e.focus({ preventScroll: true }); else if (document.activeElement !== body) document.activeElement.blur();
    for (let n = e.parentElement; n && box.contains(n); n = n.parentElement) {   // only the lists scroll: the page itself, being in 3D, must stay still
      const c = getComputedStyle(n); if (!/auto|scroll/.test(c.overflowY + c.overflowX)) continue; let x = 0, y = 0, m = e; while (m && m !== n && n.contains(m)) { x += m.offsetLeft; y += m.offsetTop; m = m.offsetParent; } if (m !== n) { x -= n.offsetLeft; y -= n.offsetTop; }
      if (y < n.scrollTop + 40) n.scrollTop = y - 40; else if (y + e.offsetHeight > n.scrollTop + n.clientHeight - 40) n.scrollTop = Math.min(y - 40, y + e.offsetHeight - n.clientHeight + 40);
      if (n.scrollWidth > n.clientWidth + 4) { if (x < n.scrollLeft) n.scrollLeft = x - 16; else if (x + e.offsetWidth > n.scrollLeft + n.clientWidth) n.scrollLeft = x + e.offsetWidth - n.clientWidth + 16; }
    }
  }
  function updown(d, fast) {
    const b = pane(); if (!b) return; const l = things(b);
    if (l.length) { let i = pick && pick.box === b ? l.indexOf(pick.e) : -1; i = i < 0 ? Math.max(0, l.findIndex((e) => e.matches('.nav-item.active'))) : Math.max(0, Math.min(l.length - 1, i + d)); return choose(l[i], b); }
    const f = b.querySelector('#apFrame iframe'); if (f && f.offsetHeight) return f.contentWindow.postMessage({ scroll: d * 140 }, '*');   // the page of an app scrolls by itself
    const n = [...b.querySelectorAll('.in,.bd,.scroll,.csvw')].filter((e) => e.offsetHeight && e.scrollHeight > e.clientHeight + 4).pop(); if (!n) return;
    roller(n, d * 140, fast);
  }
  function roller(n, px, fast) { const ts = performance.now(), y = Math.max(0, Math.min(n.scrollHeight - n.clientHeight, (roll && roll.n === n && ts - roll.ts < 450 ? roll.y : n.scrollTop) + px)); roll = { n, y, ts }; n.scrollTo({ top: y, behavior: fast || calm.matches ? 'auto' : 'smooth' }); }   // quick presses add up
  function goIn() {
    const b = pane(); if (pick && pick.box === b && pick.e.isConnected) { const e = pick.e; if (e.matches('.bvtab')) return wide < 0 ? widen(at()) : updown(1); if (!e.matches('.fdrow[data-dir="1"]')) choose(null); e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })); return; }
    if (sheet) { const x = sheet.el.querySelector('footer textarea:not([hidden])'); if (x) x.focus({ preventScroll: true }); else { const y = sheet.el.querySelector('footer [data-enter]'); if (y) y.click(); } return; }
    if (mine.on) { const p = pane(), x = p && (p.matches('.center') ? $('#txt') : p.querySelector('.vz-say textarea')); if (!mine.zoomed) mine.wide(); else if (vis(x)) x.focus({ preventScroll: true }); return; }   // W goes in, everywhere; once in, W again starts writing
    if (desk && desk.file && wide !== 2) return widen(3);
    const x = $('#txt'); if (wide < 0) widen(at()); else if (at() === 2 && vis(x)) x.focus({ preventScroll: true });
  }
  const back = () => { choose(null); if (sheet) shut(); else if (mine.on) { if (!mine.zoomed) return false; mine.wide(); } else if (wide >= 0) widen(-1); else if (desk && desk.file) closeFile(); else if (stop() !== 2) toStop(2); else if (desk) undesk(); else if (appOpen()) { $('#apTop [data-ap=back]').click(); toStop(3); } else return false; return true; };
  let said = false;   // something was dictated with M: Enter sends it, without going into the text box
  function mic() {
    const x = $('#txt'), b = $('#btnMic'); if (sheet || !vis(x) || !vis(b) || (mine.on && !mine.has('chat'))) return; said = true; if (H.mic()) return b.click();
    choose(null); if (wide >= 0) widen(-1); if (at() !== 2) toStop(2); b.click();
  }
  function tabTo(d) {   // on a tab of the right panel: the next one. After the last, you go on looking around
    if (!pick || !pick.e.matches('.bvtab')) return false; const l = [...pick.box.querySelectorAll('.bvtab')].filter((e) => e.offsetWidth), n = l[l.indexOf(pick.e) + d]; if (!n) return false;
    H.board(n.id === 'bvApps' ? 'apps' : n.id === 'bvFold' ? 'folders' : 'board'); choose(n, pick.box); return true;
  }
  function keys(ev) {   // true when the key was for moving around
    const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key, arrow = k.startsWith('Arrow'), tx = typing(ev.target); if (tx && !(arrow && tx.matches('#txt,#vz-sheet footer textarea') && !tx.value)) return false;   // in an empty text box the arrows still move you
    const side = k === 'ArrowLeft' || k === 'a' ? -1 : k === 'ArrowRight' || k === 'd' ? 1 : 0, ud = k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0, act = ev.target.closest && ev.target.closest('button,a,summary');
    if (k === 'o' && !ev.shiftKey) { if (!ev.repeat) { kb = true; choose(null); if (sheet && sheet.list) shut(); else { if (sheet) shut(true); offices_(); } } return true; }
    if (!sheet && /^[1-9]$/.test(k)) { if (!ev.repeat) { kb = true; choose(null); } return ev.repeat || mine.digit(Number(k)); }
    if (k === 'm' && !ev.shiftKey) { if (!ev.repeat) { kb = true; mic(); } return true; }
    if (k === 'Enter' && !ev.repeat && said && !pick && !sheet && (!act || act.id === 'btnMic') && at() === 2 && $('#txt').value.trim()) { said = false; $('#btnSend').click(); return true; }
    if (!side && !ud && k !== 'w' && k !== 's' && !(k === 'Enter' && pick && (!act || act === pick.e))) return false;
    if (ev.shiftKey && arrow) return false; kb = true; if (tx) tx.blur();
    if (ud) updown(ud, ev.repeat); else if (side) { if (!sheet && !tabTo(side)) { choose(null); step(side); } } else if (!ev.repeat) { if (k === 's') back(); else { goIn(); tipUsed(); } }
    return true;
  }
  // ── the hand: a light follows the index finger seen by the camera. Off every time Vision opens; its code is loaded only when asked ──
  let hand = null, handBusy = false, lit = null, sc = null;
  const blocked = () => !on || busy || !!document.querySelector('.modal-overlay.open,#wall:not([hidden]),.radial.open,.pmenu');
  const HANDY = `${PICK},[data-a=later],.tabs button,.b2-room,.center a.fref`, INHAND = `${INSIDE},header .x`;
  function under(x) {   // what the light can press: things that lead somewhere, never approve, reject or change a status
    if (!x || !x.closest) return null; if (sheet) { const e = x.closest(INHAND); return e && sheet.el.contains(e) ? e : null; }
    const d = x.closest('#vz-dock button'); if (d) return /^(full|hand|keys|more|exit)$/.test(d.dataset.a) ? null : d; if (x.closest('#vz-orb')) return orb; if (x.closest('#btnHome')) return $('#btnHome'); if (x.closest('.comp')) return vis($('#txt')) ? $('#txt') : null;
    if (mine.on) { const s = x.closest('#vz-sets [data-v]'), p = x.closest('.vz-t'), e = x.closest(HANDY); return s ? (/^(new|edit)$/.test(s.dataset.v) ? null : s) : e && p && p.contains(e) && !e.disabled ? e : null; }
    const i = which(x); if (i < 0) return null; if (i !== at() && !free_(x)) return x.closest('#vz-doing,#vz-made') && desk ? null : PAN[i];
    if (x.matches('#off3d canvas')) return x;   // the 3D building finds the room by itself
    const e = x.closest(desk && desk.file && i === 3 ? 'header [data-a=list]' : HANDY); return e && PAN[i].contains(e) && !e.disabled ? e : null;
  }
  const NEAR = [[0, 0], [0, -14], [0, 14], [-14, 0], [14, 0], [0, -28], [0, 28], [-28, 0], [28, 0]];   // a finger in the air is less precise than a mouse: what is close counts too
  let ax = 0, ay = 0; const in3d = (e, detail) => e.dispatchEvent(new CustomEvent('hand', { detail }));
  function light(e) { if (lit && lit !== e) { lit.classList.remove('vz-hand'); if (lit.matches('canvas')) in3d(lit, null); } lit = e; if (e) { if (e.matches('canvas')) in3d(e, { x: ax, y: ay }); else e.classList.add('vz-hand'); } }
  function aim(x, y) {
    if (x === null) return light(null); ax = x; ay = y; const at_ = ([a, b]) => under(document.elementFromPoint(Math.max(1, Math.min(W - 2, x + a)), Math.max(1, Math.min(Hh - 2, y + b)))); let e = at_(NEAR[0]);
    if (!e) for (const n of NEAR) { const f = at_(n); if (f && (f === lit || !e)) e = f; if (e && e === lit) break; }
    light(e);
  }
  function handPress() {
    const e = lit; if (!e || !e.isConnected) return false; if (e.matches('canvas')) { const d = { x: ax, y: ay, press: true }; in3d(e, d); return !!d.done; }
    light(null); choose(null); if (e.id === 'txt') { e.focus({ preventScroll: true }); return true; }
    kb = true; const i = PAN.indexOf(e); if (i >= 0) toStop(i); else e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })); return true;
  }
  function handScroll(d, ts) {   // the light kept at the top or at the bottom: the list moves
    if (!d || (lit && lit.closest('#vz-dock'))) { sc = null; return; } if (!sc || sc.d !== d) { sc = { d, ts, n: undefined }; return; } if (ts - sc.ts < 350) return;
    if (sc.n === undefined || (sc.n && !sc.n.isConnected)) { const b = pane(); sc.n = b ? [b, ...b.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 4 && e.clientHeight > 80 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((x, y) => y.clientHeight * y.clientWidth - x.clientHeight * x.clientWidth)[0] || null : null; }
    if (sc.n) roller(sc.n, d * 60);
  }
  const handMark = (v) => dock.querySelector('[data-a=hand]').setAttribute('aria-pressed', v);
  function handOff(msg) { if (hand) hand.stop(); light(null); sc = null; handMark(false); if (msg) H.toast(msg, 'error', 9000); }
  async function handOn() {
    if (handBusy || !on) return; handBusy = true;
    try {
      if (!hand) { const m = await import('/assets/hand.js'); hand = m.createHand({ t, aim, press: handPress, back: () => back(), turn: (d) => { if (!sheet) { choose(null); step(d); } }, scroll: handScroll, busy: blocked, still: () => on, off: handOff }); }
      await hand.start(); handMark(hand.on);
    } catch (e) { handOff(e.message); } finally { handBusy = false; }
  }
  async function handSet(b) {
    if (hand && hand.on) return handOff(); if (handBusy) return; let s; try { s = await req('', '/api/hand'); } catch (e) { return fail(e); }
    let known = false; try { known = !!localStorage.getItem('vision-hand'); } catch {} if (s.ready && known) return handOn(); if (!on) return;
    const li = (i, x) => `<li>${I(i)}<span>${x}</span></li>`, me = show(b, `${head('', t('Vision with your hand'), t('A light follows your index finger'))}<div class="bd"><ul class="hl">${li('hand-pointing', t('Point your index finger: the light goes where you point.'))}${li('hand-tap', t('Touch your thumb with your index finger: it opens.'))}${li('hand-palm', t('Open hand, still for a moment: it goes back.'))}${li('arrows-left-right', t('Light at the left or right edge: you turn. At the top or bottom: the list scrolls.'))}</ul><p class="hn">${t('The camera images stay on this device: nothing is recorded or sent. On slow computers the light can jerk: if it bothers you, turn it off with the same button.')}${s.ready ? '' : ` ${t('The first time it downloads {n} MB, then it also works without internet.', { n: s.mb })}`}</p></div><footer class="vd"><span style="flex:1"></span><button type="button" class="btn btn-primary" data-on>${t('Turn the camera on')}</button></footer>`), ok = me.el.querySelector('[data-on]');
    ok.onclick = async () => {
      ok.disabled = true; const poll = s.ready ? 0 : setInterval(async () => { try { const x = await req('', '/api/hand'); if (ok.disabled && !x.ready) ok.textContent = t('Downloading… {n}%', { n: x.done }); } catch {} }, 700);
      try { if (!s.ready) { ok.textContent = t('Downloading… {n}%', { n: 0 }); await req('', '/api/hand', 'POST', {}); } } catch (e) { ok.disabled = false; ok.textContent = t('Turn the camera on'); return fail(e); } finally { clearInterval(poll); }
      if (sheet !== me) return; try { localStorage.setItem('vision-hand', '1'); } catch {} shut(); handOn();   // closed while downloading: the camera stays off
    };
  }
  const onHand = (ev) => { kb = false; choose(null); if (mine.on && !mine.editing) mine.touch(ev.target); };
  const onKey = (ev) => {
    if (mine.editing) return; if (ev.key === 'Escape' && !desk && !sheet && !busyUi && !ev.defaultPrevented && !ev.isComposing && ev.target.matches && ev.target.matches('#txt,.vz-say textarea')) { ev.target.blur(); ev.preventDefault(); return; }   // Esc leaves the text box first, then S or Esc go back
    const box = ev.key === 'Escape' && desk && !ev.defaultPrevented && !ev.isComposing && !busyUi && !sheet && ev.target.id === 'txt'; if (box) { ev.target.blur(); if (ev.target.value.trim()) { ev.preventDefault(); return; } }   // with something written, Esc only leaves the text box; empty, it goes back one step
    if (ev.defaultPrevented || ev.isComposing || ev.metaKey || ev.ctrlKey || ev.altKey || busyUi) return;
    if (keys(ev)) return ev.preventDefault(); if (sheet || ev.key !== 'Escape' || (!box && typing(ev.target))) return; if (!back()) H.exit(); ev.preventDefault();
  };
  // A panel at the side only comes to the front with the first press, so nothing is pressed by mistake. In front, its things open here, and an empty spot opens it wide
  const which = (x) => PAN.findIndex((e) => e && e.contains(x));
  const free_ = (x) => desk && (desk.file || x.closest('#vz-doing button,#vz-made button'));   // on a desk everything answers to the first press
  let px = 0, py = 0;   // where the press began: a drag selects text, it is not a click
  const guard = (ev) => { px = ev.clientX; py = ev.clientY; if (free_(ev.target)) return; const i = which(ev.target); if (i >= 0 && i !== at() && !ev.target.closest('.comp')) { ev.preventDefault(); ev.stopPropagation(); } };
  const FULL = 'button,a,input,select,textarea,label,summary,details,canvas,.nav-item,.task,.tgroup,.vz-row,.vz-card,.prop,.nav-section,.pgroup,.pjcard,[data-act],[data-room],[data-ghead],.fdrow,.fdbar';
  const reading = (ev, x = ev.target) => Math.hypot(ev.clientX - px, ev.clientY - py) < 6 && !x.closest(FULL) && !String(getSelection()) && !vis($('#selBar'));   // a press on the text itself, not on something in it and not to select it
  function onBook(ev) {   // chat and file side by side: the one you press comes up close, the other waits
    const x = ev.target, i = which(x), stopIt = () => { ev.preventDefault(); ev.stopPropagation(); }; if (i !== 2 && i !== 3) return;
    if (wide >= 0 && wide !== i) { stopIt(); return widen(i); }
    if (wide < 0 ? reading(ev) && !x.closest('.comp') : !x.closest(FULL) && x.closest('.tabs,.vz-file>header')) widen(wide < 0 ? i : -1);
  }
  const onAway = (ev) => { if (wide >= 0 && !sheet && (ev.target === body || ev.target === app || ev.target.matches('.main,.work,#vz-sky,#vz-sky *'))) widen(-1); };   // a press outside: back as it was
  function onMine(ev) {   // in a Vision of yours everything answers to the first press
    if (!ev.detail) return; const x = ev.target, stopIt = () => { ev.preventDefault(); ev.stopPropagation(); }; let e; if (x.closest('button,a,input,select,textarea,[data-ofold],.dcol,[data-qa]')) return;
    if ((e = x.closest('.board .task')) && !x.closest('.grip,.pal,.tf')) { stopIt(); return task(e); }
    if (x.closest('.center') && (e = x.closest('.row[data-fr]')) && !String(getSelection())) { stopIt(); return exchange(H.here(), e.dataset.fr, e.dataset.to, e); }
    if ((e = x.closest('#vz-you .vz-card')) && !x.closest(FULL.replace('.vz-card,.prop,', '')) && props[cur]) { stopIt(); return decision(props[cur], e); }
    if (mine.has('chat') || !x.closest('.sidebar')) return;
    if ((e = x.closest('#emps .nav-item[data-id]'))) { stopIt(); return person(H.here(), Number(e.dataset.id), e); }
    if ((e = x.closest('#pinList [data-pin]'))) { stopIt(); const [o, n] = e.dataset.pin.split('/'); return person(o, Number(n), e); }
  }
  function onPick(ev) {
    if (mine.on) return onMine(ev); if (ev.detail && desk && desk.file) return onBook(ev);
    if (!ev.detail || free_(ev.target)) return; const x = ev.target, i = which(x); if (i < 0) return;   // detail 0: pressed from the keyboard or by the page itself
    const stopIt = () => { ev.preventDefault(); ev.stopPropagation(); };
    if (i !== at()) { if (x.closest('.comp')) { toStop(2); return; } stopIt(); toStop(i); return; }
    let e;
    if (i === 3 && (e = x.closest('.task')) && !x.closest('select,button,a,input,.grip,.pal,.tf')) { stopIt(); return task(e); }
    if (i === 1 && !x.closest('button,[data-ofold],.dcol,[data-qa]')) {
      if ((e = x.closest('#emps .nav-item[data-id]'))) { stopIt(); return person(H.here(), Number(e.dataset.id), e); }
      if ((e = x.closest('#pinList [data-pin]'))) { stopIt(); const [o, n] = e.dataset.pin.split('/'); return person(o, Number(n), e); }
      if ((e = x.closest('#offList [data-off]')) && off(e.dataset.off)) { stopIt(); return office(e.dataset.off, e); }
      if (x.closest('.nav-item,.pgroup')) { setTimeout(() => toStop(2), 0); return; }
    }
    if (i === 2 && !x.closest('a,button') && (e = x.closest('.row[data-fr]')) && !String(getSelection())) { stopIt(); return exchange(H.here(), e.dataset.fr, e.dataset.to, e); }
    if (i === 4 && (e = x.closest('.vz-card')) && !x.closest(FULL.replace('.vz-card,.prop,', '')) && props[cur]) { stopIt(); return decision(props[cur], e); }
    if (i === 2 && wide < 0 && x.closest('#body') && reading(ev)) return widen(2);
    if (String(getSelection()) || (i === 2 ? !x.matches('.tabs,.center,#projScreen') : x.closest(FULL))) return;
    widen(wide >= 0 ? -1 : i);
  }

  // ── the thing you pressed, in front of you: a task, a person, an office, a decision ──
  let sheet = null;
  const veil = mk('div', 'vz-veil');
  const fly0 = (src) => { const a = src && src.isConnected && src.getBoundingClientRect(), b = sheet.el.getBoundingClientRect(); return a && a.width ? `translate(${(a.left + a.width / 2 - b.left - b.width / 2).toFixed(1)}px,${(a.top + a.height / 2 - b.top - b.height / 2).toFixed(1)}px) scale(${Math.max(.12, a.width / b.width).toFixed(3)},${Math.max(.08, a.height / b.height).toFixed(3)})` : 'scale(.9)'; };
  function show(src, html, more) {
    if (sheet) shut(true);
    const el = mk('section', 'vz-sheet', '', html); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', el.querySelector('h2').textContent); el.tabIndex = -1;
    body.append(veil, el); sheet = { el, src, back: document.activeElement, ...more }; const me = sheet; void el.offsetWidth; veil.classList.add('on'); veil.onclick = () => shut();
    el.onclick = (ev) => { if (ev.target.closest('.x')) shut(); const a = ev.target.closest('a.fref'); if (a && me.who && !(ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey)) { ev.preventDefault(); ev.stopPropagation(); goFile(me.o, me.who, a.dataset.p); } };
    el.onkeydown = (ev) => { if (ev.key !== 'Tab') return; const l = [...el.querySelectorAll('button,a[href],input,select,textarea')].filter((y) => y.offsetWidth && !y.disabled), f = l[0], z = l[l.length - 1]; if (ev.shiftKey ? document.activeElement === f || document.activeElement === el : document.activeElement === z) { ev.preventDefault(); (ev.shiftKey ? z : f).focus(); } };
    moving(560); if (!calm.matches) el.animate([{ transform: fly0(src), opacity: 0 }, { opacity: 1, offset: .45 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.9,.25,1)' }); el.focus({ preventScroll: true });
    return me;
  }
  function shut(now_) {
    const s = sheet; if (!s) return; s.el.inert = true; veil.classList.remove('on'); const to = fly0(s.src); sheet = null; const end = () => { s.el.remove(); if (!sheet) veil.remove(); }; if (!now_ && s.ret && on && !busy) { s.el.remove(); s.ret(); return; } if (s.back && s.back.isConnected && s.back !== body) s.back.focus({ preventScroll: true });
    if (now_ || calm.matches || busy) return end(); s.el.id = 'vz-sheet'; s.el.animate([{ transform: 'none', opacity: 1 }, { transform: to, opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }).finished.then(end, end);
  }
  const head = (pic, title, sub) => `<header>${pic}<div><h2>${esc(title)}</h2><p>${sub}</p></div><button type="button" class="x" title="${t('Close')}" aria-label="${t('Close')}">${I('x')}</button></header>`;
  const gone = () => { if (sheet) sheet.ret = null; shut(); };   // the sheet leads somewhere else: no going back to the list
  const enter = (o) => { gone(); H.leave(o.company ? '#/' : `#/office/${o.id}`); toStop(2); };
  const chat = (o, id) => { gone(); sit(o, id); };
  async function goFile(o, id, p) {   // a file from a task or an office: at the desk of who made it, beside the chat
    gone(); if (mine.on) mine.go(''); sit(o, id); if (await openFile(p)) return; if (myDesk(o, id)) req(o, '/api/open-file', 'POST', { path: p, emp: id, tree: true }).then(() => H.toast(t('File opened.'), 'ok'), fail);
  }
  const fail = (e) => H.toast(e.message, 'error');

  function task(e, x = H.task(e), ret) {
    if (!x) return; const { t: k, office: o, who } = x, sel = e.querySelector('select[data-act=assignee]'), check = !k.project_id;
    const s = show(e, `${head(who ? H.face(who, 46, false) : '', k.title, `#${k.id}${k.assignee ? ` · ${esc(k.assignee)}` : ''}${ret && off(o) ? ` · ${esc(off(o).name)}` : ''}`)}<div class="bd"><div class="vz-seg">${Object.entries(H.status).map(([v, n]) => `<button type="button" data-st="${v}" aria-pressed="${v === k.status}">${esc(n)}</button>`).join('')}</div>${H.files(k) ? `<h3>${t('Files')}</h3>${H.files(k)}` : ''}${k.notes ? `<h3>${t('Notes')}</h3><div class="tx">${esc(k.notes)}</div>` : ''}${k.description ? `<h3>${t('What to do')}</h3><div class="tx">${esc(k.description)}</div>` : ''}${sel ? `<h3>${t('Assigned to')}</h3><select>${sel.innerHTML}</select>` : ''}${!k.description && !k.notes ? `<p class="s" style="margin-top:16px;color:var(--muted)">${t('No details written yet.')}</p>` : ''}</div>${check ? `<footer class="vd"${k.status === 'review' ? '' : ' hidden'}><textarea hidden rows="2" placeholder="${esc(t('What should change?'))}" aria-label="${esc(t('What should change?'))}"></textarea><span style="flex:1"></span><button type="button" class="btn" data-redo>${t('Redo')}</button><button type="button" class="btn btn-primary" data-ok>${t('Looks good')}</button></footer>` : ''}`, { o, who: who && who.id, ret });
    const q = (y) => s.el.querySelector(y), put = async (b) => { try { await req(o, `/api/tasks/${k.id}`, 'PUT', b); H.redraw(); return true; } catch (er) { fail(er); return false; } };
    s.el.querySelectorAll('[data-st]').forEach((b) => { b.onclick = async () => { if (await put({ status: b.dataset.st })) { s.el.querySelectorAll('[data-st]').forEach((y) => y.setAttribute('aria-pressed', y === b)); if (check) q('footer').hidden = b.dataset.st !== 'review'; } }; });
    const f = q('.bd select'); if (f) { f.value = sel.value; f.onchange = async () => { if (!await put({ assignee: f.value })) f.value = sel.value; }; }
    if (!check) return; const ta = q('textarea'), ok = q('[data-ok]'), re = q('[data-redo]');
    ok.onclick = async () => { ok.disabled = re.disabled = true; if (!ta.hidden) { ta.hidden = true; re.hidden = false; ok.textContent = t('Looks good'); ok.disabled = re.disabled = false; return redo(); } if (await put({ status: 'done' })) { H.toast(t('Task closed.'), 'ok'); if (sheet === s) shut(); } else ok.disabled = re.disabled = false; };
    re.onclick = () => { ta.hidden = false; re.hidden = true; ok.textContent = t('Send back'); ta.focus(); };
    ta.onkeydown = (ev) => { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); ok.click(); } };
    async function redo() {   // back to the person, with the reason: written on the task and sent to them
      const why = ta.value.trim(); if (!why) { re.click(); return H.toast(t('Write what should change.'), 'error'); } ok.disabled = true;
      const i = String(k.assignee).lastIndexOf('@'), to = i > 0 ? k.assignee.slice(0, i) : k.assignee, so = i > 0 ? k.assignee.slice(i + 1) : o, there = off(so) && (off(so).team || []).some((y) => y.name === to && y.active);
      if (!await put({ status: 'todo', note: t('To redo: {why}', { why }) })) { re.click(); ok.disabled = false; return; }
      try { if (there) await req(so, '/api/send', 'POST', { to, text: t('Task #{id} “{title}” is to be redone: {why}', { id: k.id, title: k.title, why }), ...(so === o ? { task_id: k.id } : {}) }); H.toast(there ? t('Sent back to {name}.', { name: to }) : t('The task is open again, but nobody is in charge of it.'), there ? 'ok' : 'error'); } catch (er) { fail(er); }
      if (sheet === s) shut();
    }
  }
  const lines = (l) => l.map((y) => { const me = y.from_name === 'utente', br = !me && String(y.text).match(/\[BRIEF\]([\s\S]*?)(?:\[\/BRIEF\]|$)/i), tx = br ? br[1].trim() : String(y.text); return `<div class="vz-msg${me ? ' me' : ''}">${me ? `<div class="tx">${esc(tx.slice(0, 700))}${tx.length > 700 ? '…' : ''}</div>` : H.md(tx.length > 1100 ? `${tx.slice(0, 1100)}…` : tx)}<small>${H.when(y.ts)}</small></div>`; }).join('');
  async function person(o, id, src) {
    const u = off(o), e0 = u && (u.team || []).find((y) => y.id === id); if (!e0) return; if (o === H.here() && !(mine.on && !mine.has('chat') && !mine.has(`talk:${o}/${id}`))) return chat(o, id);   // someone of this office: straight to their desk. Of another one: a card, to have a look
    const s = show(src, `${head(H.face(e0, 52, false), e0.name, `<span data-r></span>`)}<div class="bd"><div data-now></div><div data-m></div></div><footer><textarea rows="1" placeholder="${esc(t('Write to {name}…', { name: e0.name }))}" aria-label="${esc(t('Write to {name}…', { name: e0.name }))}"></textarea><button type="button" class="btn btn-primary" data-send>${t('Send')}</button><button type="button" class="btn btn-secondary" data-chat>${t('Open chat')}</button></footer>`, { office: o });
    const q = (y) => s.el.querySelector(y), ta = q('textarea'); q('[data-chat]').onclick = () => chat(o, id); let sig = '';
    s.load = async () => {
      try {
        const [st, m] = await Promise.all([req(o, '/api/state'), req(o, `/api/messages?employee=${id}`)]); if (sheet !== s) return; const e = st.employees.find((y) => y.id === id); if (!e) return;
        q('[data-r]').textContent = [e.role, u.name].filter(Boolean).join(' · ');
        const open = st.tasks.filter((y) => y.assignee === e.name && y.status !== 'done' && !y.project_id);
        q('[data-now]').innerHTML = `<div class="vz-seg" style="color:var(--muted);font-size:13.5px"><span>${e.working ? esc(human(e.activity) || t('Working…')) : t('Waiting for a message')}</span>${open.length ? `<span>· ${open.length === 1 ? t('1 open task') : t('{n} open tasks', { n: open.length })}</span>` : ''}</div>`;
        const l = m.slice(-6), k = l.map((y) => y.id).join(); if (k === sig) return; sig = k;
        q('[data-m]').innerHTML = l.length ? `<h3>${t('Latest messages')}</h3>${lines(l)}` : `<p style="margin-top:16px;color:var(--muted)">${t('No messages with {name}.', { name: esc(e.name) })}</p>`;
        const bd = q('.bd'); bd.scrollTop = bd.scrollHeight;
      } catch (er) { if (sheet === s) fail(er); }
    };
    const send = async () => { const text = ta.value.trim(), b = q('[data-send]'); if (!text || b.disabled) return; b.disabled = true; try { await req(o, '/api/send', 'POST', { to: e0.name, text }); ta.value = ''; await s.load(); } catch (er) { fail(er); } b.disabled = false; ta.focus({ preventScroll: true }); };
    q('[data-send]').onclick = send; ta.onkeydown = (ev) => { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); send(); } }; ta.oninput = () => { ta.style.height = ''; ta.style.height = `${Math.min(130, ta.scrollHeight + 2)}px`; }; if (!kb) ta.focus({ preventScroll: true }); s.load();
  }
  const jobRow = (y) => `<button type="button" class="vz-row" data-j="${y.id}"${y.office ? ` data-jo="${esc(y.office)}"` : ''}><div><b>${esc(y.title)}</b><span class="s">${esc([y.assignee, y.office ? (off(y.office) || {}).name : H.status[y.status]].filter(Boolean).join(' · '))}${y.office ? [ago(Date.parse(y.updated_at || y.ts))].filter(Boolean).map((x) => ` · ${x}`).join('') : ''}</span></div></button>`;
  function offRows(at_) {   // every office, in the order of the tree. The one you are in is marked
    const all = offs(), rows = [], put = (p, d) => all.filter((o) => !o.company && (all.some((x) => x.id === o.parent && !x.company) ? o.parent : '') === p).forEach((o) => { rows.push([o, d]); if (d < 8) put(o.id, d + 1); }); all.filter((o) => o.company).forEach((o) => rows.push([o, 0])); put('', 0);
    return rows.map(([o, d]) => { const w = (o.team || []).filter((e) => e.working).length, n = o.proposals || 0; return `<button type="button" class="vz-row${w ? ' busy' : ''}" ${at_}="${esc(o.id)}" style="margin-left:${d * 22}px;width:calc(100% - ${d * 22}px)"${o.id === H.here() ? ' aria-current="true"' : ''}><span class="vz-dot" style="--c:${esc(o.color || '#8fb4ff')}"></span><div><b>${esc(o.company ? t('Company') : o.name)}</b><span class="s">${[o.id === H.here() ? t('You are here') : '', w ? t('{n} at work', { n: w }) : o.open ? t('All quiet') : t('Off'), n ? (n === 1 ? t('1 decision') : t('{n} decisions', { n })) : ''].filter(Boolean).join(' · ')}</span></div></button>`; }).join('');
  }
  function offices_(src) {   // from anywhere
    const s = show(src || dock.querySelector('[data-a=offices]'), `${head('', t('Offices'), '')}<div class="bd">${offRows('data-of')}</div>`, { list: true });
    s.el.querySelector('.bd').onclick = (ev) => { const b = ev.target.closest('[data-of]'); if (!b) return; office(b.dataset.of, b); if (sheet) sheet.ret = () => offices_(); };
  }
  async function office(id, src) {
    const o = off(id); if (!o) return;
    const s = show(src, `${head(`<span class="vz-dot" style="--c:${esc(o.color || '#8fb4ff')};width:16px;height:16px"></span>`, o.company ? t('Company') : o.name, '<span data-r></span>')}<div class="bd"></div><footer><span style="flex:1"></span><button type="button" class="btn btn-primary" data-enter>${t('Enter the office')}</button></footer>`, { office: id });
    s.el.querySelector('[data-enter]').onclick = () => enter(o);
    s.load = async () => {
      try {
        const st = await req(id, '/api/state'); if (sheet !== s) return; const w = st.employees.filter((e) => e.working), stop = st.tasks.filter((y) => y.status === 'blocked' && !y.project_id), tk = st.tasks.filter((y) => !['done', 'blocked'].includes(y.status) && !y.project_id), who = (n) => (st.employees.find((z) => z.id === n) || {}).name || '', filesOf = (l) => (l && l.length ? `<h3>${t('Latest files')}</h3>${l.slice(0, 6).map((y) => `<button type="button" class="vz-row" data-f="${esc(y.path)}" data-e2="${y.emp}" title="${esc(y.path)}"><span class="vz-ic">${I(icon(y.name))}</span><div><b>${esc(y.name)}</b><span class="s">${esc(who(y.emp))} · ${ago(y.ts)}</span></div></button>`).join('')}` : ''), kids = offs().filter((k) => k.parent === id && !k.company), bd = s.el.querySelector('.bd'), y0 = bd.scrollTop;
        s.el.querySelector('[data-r]').textContent = o.open ? (w.length ? t('{n} at work', { n: w.length }) : t('All quiet')) : t('Off');
        bd.innerHTML = `${st.proposals.length ? `<button type="button" class="vz-row" data-dec>${I('hand-palm')}<div><b>${t('Waiting for you')}</b><span class="s">${st.proposals.length === 1 ? t('1 decision') : t('{n} decisions', { n: st.proposals.length })}</span></div></button>` : ''}<h3>${t('People')}</h3>${w.map((e) => `<button type="button" class="vz-row busy" data-e="${e.id}">${H.face(e, 38, false)}<div><b>${esc(e.name)}</b><span class="s">${esc(human(e.activity) || t('Working…'))}</span></div></button>`).join('')}<div class="vz-ppl">${st.employees.filter((e) => e.active && !e.working).map((e) => `<button type="button" data-e="${e.id}" title="${esc(e.role || '')}">${H.face(e, 30, false)}<span>${esc(e.name)}</span></button>`).join('')}</div>${stop.length ? `<h3>${t('Stopped')}</h3>${stop.slice(0, 8).map(jobRow).join('')}` : ''}${kids.length ? `<h3>${t('Offices inside')}</h3>${kids.map((k) => `<button type="button" class="vz-row" data-of="${esc(k.id)}"><span class="vz-dot" style="--c:${esc(k.color || '#8fb4ff')}"></span><div><b>${esc(k.name)}</b></div></button>`).join('')}` : ''}<div data-fl>${filesOf(s.fl)}</div>${tk.length ? `<h3>${t('Open tasks')}</h3>${tk.slice(0, 12).map(jobRow).join('')}` : ''}`;
        bd.onclick = (ev) => { const f = ev.target.closest('[data-f]'), j = ev.target.closest('[data-j]'), k = ev.target.closest('[data-of]'); if (k) { const r = s.ret; office(k.dataset.of, k); if (sheet) sheet.ret = () => { office(id); if (sheet) sheet.ret = r; }; } else if (f) goFile(id, Number(f.dataset.e2), f.dataset.f); else if (j) { const y = st.tasks.find((z) => z.id === Number(j.dataset.j)); task(j, { t: y, office: id, who: st.employees.find((z) => z.name === y.assignee) }, () => office(id)); } };
        if (!s.asked) { s.asked = true; req(id, '/api/made', 'POST', { all: true }).then((r) => { s.fl = r.files; const b = s.el.querySelector('[data-fl]'); if (b) b.innerHTML = filesOf(s.fl); }, () => {}); }
        bd.scrollTop = y0; bd.querySelectorAll('[data-e]').forEach((b) => { b.onclick = () => person(id, Number(b.dataset.e), b); }); const d = bd.querySelector('[data-dec]'); if (d) d.onclick = () => { const i = props.findIndex((y) => y.o.id === id); if (i >= 0) cur = i; if (mine.on && !mine.has('you') && props[i]) return decision(props[i], d); shut(); if (mine.on) mine.pulse('you'); toStop(4); drawYou(true); };
      } catch (er) { if (sheet === s) fail(er); }
    };
    s.load();
  }
  function decision(c, src) {
    const s = show(src, `${head('', t('Waiting for you'), esc(c.o.name))}<div class="bd"><div class="vz-card">${H.propCard(c.s, c.p)}</div></div>`); s.dec = true; wire(s.el, c);
  }

  // ── while you were away: everything since you last looked, in one place ──
  const AWAY = 'vision-away', DAY = 86400e3, awayAt = () => { let v = 0; try { v = Number(localStorage.getItem(AWAY)); } catch {} return Math.max(v || Date.now() - DAY, Date.now() - 7 * DAY); };
  const jobsSince = (ts) => H.notifs().filter((x) => x.type === 'agent' && Date.parse(x.ts) > ts && off(x.office)).reverse();
  let since = 0;
  async function away(src, first) {
    if (first) { since = awayAt(); try { localStorage.setItem(AWAY, Date.now()); } catch {} }
    const g0 = offs().find((o) => o.company), d = lead(g0), again = () => away(orb), all_ = new Set();
    const s = show(src, `${head(d ? H.face(d, 52, false) : '', t('While you were away'), t('Since {when}', { when: new Date(since).toLocaleString(lang, { weekday: 'long', hour: '2-digit', minute: '2-digit' }) }))}<div class="bd"></div>${d ? `<footer><span style="flex:1"></span><button type="button" class="btn btn-primary" data-dir>${t('Write to {name}', { name: esc(d.name) })}</button></footer>` : ''}`);
    const bd = s.el.querySelector('.bd'), b0 = s.el.querySelector('[data-dir]'); if (b0) b0.onclick = () => chat(g0.id, d.id); let tasks = null;
    const draw = () => {
      if (sheet !== s) return; const sec = (k, title, l, n = 5) => (l.length ? `<h3>${title}</h3>${(all_.has(k) ? l : l.slice(0, n)).join('')}${l.length > n && !all_.has(k) ? `<button type="button" class="vz-link" data-more="${k}">${t('Show all {n}', { n: l.length })}</button>` : ''}` : '');
      const T = tasks || [], ask = [...props.map((x, i) => `<button type="button" class="vz-row ask" data-p="${i}"><span class="vz-ic">${I('hand-palm')}</span><div><b>${esc(x.o.name)}</b><span class="s">${esc(plain(x.p.why) || t('A decision to take'))}</span></div></button>`), ...peer().map((x) => `<button type="button" class="vz-row ask" data-n="${x.id}"><span class="vz-ic">${I('hand-palm')}</span><div><b>${esc(x.title)}</b><span class="s">${esc(plain(x.body))}</span></div></button>`)];
      const jobs = jobsSince(since).map((x) => { const o = off(x.office), e = (o.team || []).find((y) => y.id === x.emp); return `<button type="button" class="vz-row" data-n="${x.id}">${e ? H.face(e, 38, false) : ''}<div><b>${esc(e ? e.name : x.title)}</b><span class="s">${esc(plain(x.body))}</span></div></button>`; });
      const wait = offs().filter((o) => !o.open && o.pending).map((o) => `<button type="button" class="vz-row" data-o="${esc(o.id)}"><div><b>${esc(o.name)}</b><span class="s">${o.pending === 1 ? t('Off, with 1 message waiting') : t('Off, with {n} messages waiting', { n: o.pending })}</span></div></button>`);
      const y0 = bd.scrollTop, html = sec('a', t('To decide'), ask) + sec('c', t('To check'), T.filter((x) => x.status === 'review').map(jobRow)) + sec('j', t('Finished'), [...jobs, ...T.filter((x) => x.status === 'done').map(jobRow)]) + sec('s', t('Stopped'), [...T.filter((x) => x.status === 'blocked').map(jobRow), ...wait]);
      bd.innerHTML = html || `<p style="margin:16px 0;color:var(--muted)">${tasks ? t('Nothing new. All quiet.') : t('Loading…')}</p>`; bd.scrollTop = y0;
    };
    bd.onclick = (ev) => {
      const b = ev.target.closest('button'); if (!b) return; const D = b.dataset;
      if (D.more) { all_.add(D.more); draw(); }
      else if (D.j) { const y = tasks.find((z) => z.id === Number(D.j) && z.office === D.jo); task(b, { t: y, office: y.office, who: (off(y.office).team || []).find((z) => z.name === y.assignee) }, again); }
      else if (D.p) { const c = props[Number(D.p)]; if (c) { decision(c, b); sheet.ret = again; } }
      else if (D.o) office(D.o, b);
      else if (D.n) { const x = H.notifs().find((y) => y.id === Number(D.n)); if (!x) return; H.mark(x.id); if (x.office && x.emp && off(x.office)) chat(x.office, x.emp); else { gone(); H.open(x); } }
    };
    s.draw = draw; draw(); drawNow(); s.load = async () => { try { const r = await req(g0 ? g0.id : H.here(), '/api/away', 'POST', { since }); tasks = r.tasks; draw(); } catch (e) { if (sheet === s) fail(e); } }; s.load();
  }
  // ── what two colleagues wrote to each other ──
  function exchange(o, a, b, src) {
    const u = off(o), f = (n) => ((u && u.team) || []).find((e) => e.name === n), fa = f(a), s = show(src, `${head(fa ? H.face(fa, 46, false) : '', `${a} ↔ ${b}`, esc(u ? u.name : ''))}<div class="bd"></div>`, { office: o }), bd = s.el.querySelector('.bd'); let sig = '';
    s.load = async () => { try { const l = await req(o, '/api/exchange', 'POST', { a, b }); if (sheet !== s) return; const k = l.map((x) => x.id).join(); if (k === sig && k) return; sig = k; bd.innerHTML = l.map((x) => `<div class="vz-msg${x.from_name === b ? ' me' : ''}">${H.md(x.text)}<small>${esc(x.from_name)} · ${ago(Date.parse(x.ts))}</small></div>`).join('') || `<p style="color:var(--muted)">${t('No messages between them.')}</p>`; bd.scrollTop = bd.scrollHeight; } catch (e) { if (sheet === s) fail(e); } };
    s.load();
  }

  // ── the desk of one person ──
  const myDesk = (o, id) => desk && desk.o === o && desk.id === id, lang = document.documentElement.lang || 'en', rel = new Intl.RelativeTimeFormat(lang, { numeric: 'auto', style: 'long' });
  const ago = (ts) => { if (!ts) return ''; const m = (ts - Date.now()) / 6e4, a = Math.abs(m); return a < 1 ? t('just now') : a < 60 ? rel.format(Math.round(m), 'minute') : a < 1440 ? rel.format(Math.round(m / 60), 'hour') : a < 10080 ? rel.format(Math.round(m / 1440), 'day') : new Date(ts).toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric' }); };
  const KIND = [[/\.(md|markdown|txt|rtf|docx?|pages)$/i, 'file-text'], [/\.(csv|tsv|xlsx?|numbers)$/i, 'table'], [/\.(png|jpe?g|gif|webp|svg|heic|tiff?)$/i, 'image'], [/\.pdf$/i, 'file-pdf'], [/\.(mp4|m4v|mov|webm|mkv|avi)$/i, 'film-strip'], [/\.(mp3|m4a|wav|aac|ogg|flac)$/i, 'music-notes'], [/\.(pptx?|key)$/i, 'presentation-chart'], [/\.html?$/i, 'browser']];
  const icon = (n) => (KIND.find(([r]) => r.test(n)) || [0, 'file'])[1], IMG = /\.(png|jpe?g|gif|webp|svg)$/i;
  function sit(o, id) {
    if (!off(o)) return; if (mine.on) { const k = `talk:${o}/${id}`; if (mine.has('chat')) { H.talk(o, id); return mine.pulse('chat'); } if (mine.has(k)) return mine.pulse(k); mine.go(''); } if (myDesk(o, id)) { closeFile(); toStop(2); return; }
    if (desk) { H.detach(); drop(); } if (wide >= 0) widen(-1);
    const fresh_ = !desk; desk = { o, id, file: null, left: false, right: false, steps: [], files: [], queue: [], url: '' }; const me = desk;
    if (fresh_) { app.append(doing_, made); body.classList.add('vz-desk'); }
    doing_.innerHTML = made.innerHTML = ''; [doing_, made].forEach((e) => { e.__h = ''; e.classList.add('out'); }); front = want = 2; H.talk(o, id); flow(); deskCheck(); loadDesk();
    setTimeout(() => { if (desk === me && !kb && !sheet && !document.querySelector('.modal-overlay.open')) { const x = $('#txt'); if (vis(x)) x.focus({ preventScroll: true }); } }, 900);
  }
  function deskCheck() {   // the page went somewhere else by itself (a link, a notification): the desk closes
    if (!desk) return; const s = H.sel(), here = H.here() === desk.o && s.id === desk.id && !s.pv;
    if (here && !desk.ok) { desk.ok = true; if (s.tab !== 'chat') H.talk(desk.o, desk.id); } else if (!here && desk.ok) return undesk();
    if (here) drawDoing();
  }
  function undesk(now_) {
    if (!desk) return; if (wide >= 0) widen(-1); H.detach(); drop(); desk = null; body.classList.remove('vz-desk', 'vz-book'); [doing_, made].forEach((e) => { e.classList.remove('vz-front'); e.classList.add('out'); }); front = want = 2;
    if (now_) { doing_.remove(); made.remove(); return; } flow(); drawNow(); drawYou(true); setTimeout(() => { if (!desk) { doing_.remove(); made.remove(); } }, 760);
  }
  function appear(e, s) { if (!calm.matches) { e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' }); e.animate([{ transform: `translateX(${s * 90}px) rotateY(${-s * 22}deg)` }, { transform: 'none' }], { duration: 800, easing: 'cubic-bezier(.2,.9,.25,1)', composite: 'add' }); } }
  const lk = createLook({ H, t, esc, I, mk, calm, off, desk: () => desk, mine: () => mine.on, wide: () => wide >= 0 || !!(desk && desk.file), person: (o, id, b) => person(o, id, b), moved: () => { if (on && !busy && !mine.on) flow(); } });
  function sides() {   // a side with nothing to say is not there
    const l = !!doing_.__h, r = !!desk.files.length; if (l === desk.left && r === desk.right) return; const nl = l && !desk.left && !desk.file, nr = r && !desk.right && !desk.file; if (!l && wide === 1 || !r && !desk.file && wide === 3) widen(-1); desk.left = l; desk.right = r; if (!PAN[at()]) want = front = 2;
    flow([nl && doing_, nr && made]); if (nl) appear(doing_, -1); if (nr) appear(made, 1); if (want !== 2 && !PAN[want]) toStop(2);
  }
  function drawDoing() {   // while at work: the steps as they tell them, the latest first (no single commands: those are in the Activity tab)
    if (!desk || H.here() !== desk.o) return; const st = H.state(), e = st && st.employees.find((y) => y.id === desk.id); if (!e) return;
    const live = e.working, steps = desk.steps, ask = st.proposals.filter((p) => p.from_name === e.name), jobs = st.tasks.filter((y) => y.assignee === e.name && y.status !== 'done' && !y.project_id).sort((a, b) => (b.status === 'doing') - (a.status === 'doing')), q = e.pending ? desk.queue : [];
    const html = !live && !ask.length && !jobs.length && !q.length ? '' : `<header class="p">${H.face(e, 44, false)}<div><h2>${esc(e.name)}</h2><p>${live ? t('At work') : esc(e.role || '')}</p></div></header><div class="in">${ask.map((p) => `<button class="vz-row ask" data-ask="${p.id}"><span class="vz-ic">${I('hand-palm')}</span><div><b>${t('Waiting for you')}</b><span class="s">${esc(plain(p.why) || t('A decision to take'))}</span></div></button>`).join('')}${live ? `<div class="vz-live">${steps.length ? steps.map((y) => `<div class="st"><time>${H.when(y.ts)}</time><p>${esc(plain(y.text).slice(0, 700))}</p></div>`).join('') : `<b>${t('Working…')}</b>`}</div>` : ''}${jobs.length ? `<h3>${t('Tasks')}</h3>${jobs.slice(0, 12).map((y) => `<button class="vz-row" data-job="${y.id}"><div><b>${esc(y.title)}</b><span class="s">${esc(H.status[y.status] || '')}</span></div></button>`).join('')}` : ''}${q.length ? `<h3>${t('Still to read')}</h3>${q.slice(0, 8).map((y) => `<button class="vz-row" data-fr="${esc(y.from_name)}"${/^(utente|sistema)$/.test(y.from_name) ? ' disabled style="cursor:default"' : ''}><div><b>${esc(y.from_name === 'utente' ? t('You') : y.from_name)}</b><span class="s">${esc(plain(y.text).slice(0, 200))}</span></div></button>`).join('')}` : ''}</div>`;
    if (doing_.__h !== html) { const y = (doing_.querySelector('.in') || {}).scrollTop || 0; doing_.__h = html; if (html) { doing_.innerHTML = html; doing_.querySelector('.in').scrollTop = y; } } sides();
  }
  function drawMade() {
    if (!desk || desk.file) return; const l = desk.files, f = l[0], html = !f ? '' : `<header><h2>${t('Files')}</h2><p>${t('The latest first')}</p></header><div class="in"><button class="vz-top" data-file="${esc(f.path)}"><span class="pv${f.peek ? '' : IMG.test(f.name) && f.size < 8e6 ? ' im' : ' no'}">${f.peek ? esc(f.peek) : IMG.test(f.name) ? '' : I(icon(f.name))}</span><span class="cap"><b>${esc(f.name)}</b><span class="s">${ago(f.ts)}</span></span></button>${l.slice(1).map((y) => `<button class="vz-row" data-file="${esc(y.path)}" title="${esc(y.path)}"><span class="vz-ic">${I(icon(y.name))}</span><div><b>${esc(y.name)}</b><span class="s">${ago(y.ts)}</span></div></button>`).join('')}</div>`;
    if (made.__h !== html) { const y = (made.querySelector('.in') || {}).scrollTop || 0; made.__h = html; made.classList.remove('vz-file'); if (html) { made.innerHTML = html; made.querySelector('.in').scrollTop = y; const im = made.querySelector('.pv.im'); if (im) { const me = desk; bytes(f.path).then(({ url }) => { if (desk === me && im.isConnected) { drop(); me.url = url; im.style.backgroundImage = `url("${url}")`; } else URL.revokeObjectURL(url); }, () => {}); } } }
    sides();
  }
  const drop = () => { if (desk && desk.url) { URL.revokeObjectURL(desk.url); desk.url = ''; } };
  async function bytes(p) { const r = await fetch('/api/file-bytes', { method: 'POST', headers: { 'content-type': 'application/json', 'x-office': desk.o }, body: JSON.stringify({ path: p, emp: desk.id, tree: true }) }); if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || t('Error {status}', { status: r.status })); return { url: URL.createObjectURL(await r.blob()), path: decodeURIComponent(r.headers.get('x-file-path') || p) }; }
  let deskT = 0;
  const deskSoon = () => { if (!deskT) deskT = setTimeout(() => { deskT = 0; if (on && desk) loadDesk(); }, 1200); };
  async function loadDesk() {
    const me = desk; if (!me || me.loading) { if (me) me.again = true; return; } me.loading = true;
    try { const who = ((off(me.o) || {}).team || []).find((y) => y.id === me.id), [a, q, st] = await Promise.all([req(me.o, '/api/made', 'POST', { emp: me.id }), req(me.o, `/api/queue?employee=${me.id}`), who ? req(me.o, `/api/events?steps=1&employee=${encodeURIComponent(who.name)}`) : []]); if (desk === me) { me.files = a.files; me.queue = q; me.steps = st.filter((y) => y.type === 'text'); if (me.file) readFile(true); else drawMade(); deskCheck(); } } catch (e) { console.error(e); }
    me.loading = false; if (me.again && desk === me) { me.again = false; deskSoon(); }
  }
  // ── a file beside the chat ──
  const TEXT = /\.(md|markdown|txt|csv|tsv|html?)$/i, VIEW = /\.(png|jpe?g|gif|webp|svg|pdf|mp4|m4v|mov|webm|mp3|m4a|wav|aac|ogg|flac)$/i;
  async function openFile(p) {
    if (!desk) return false; const me = desk, was = me.file, f = { path: p, name: p.split(/[\\/]/).pop(), sig: '' }; if (wide >= 0) widen(-1); me.file = f; H.detach();
    if (!await readFile(false)) { if (me.file === f) { me.file = was; } return false; } if (desk !== me || me.file !== f) return true;
    H.attach(f.path); front = want = 2; flow(was || me.right ? null : [made]); if (!was) { if (!me.right) appear(made, 1); else if (!calm.matches) made.animate([{ clipPath: 'inset(0 45% 0 0 round 24px)' }, { clipPath: 'inset(0 0 0 0 round 24px)' }], { duration: 620, easing: 'cubic-bezier(.25,.9,.25,1)' }); }
    return true;
  }
  function closeFile() { if (!desk || !desk.file) return; if (wide >= 0) widen(-1); desk.file = null; H.detach(); drop(); made.__h = ''; made.classList.remove('vz-file'); desk.right = !!desk.files.length; if (!desk.right) made.classList.add('out'); front = want = 2; drawMade(); flow(); }
  async function readFile(again) {   // again: the person may have changed it, so what is new lights up for a moment
    const me = desk, f = me.file, info = me.files.find((y) => y.path === f.path), sig = info ? `${info.ts}/${info.size}` : ''; if (again && VIEW.test(f.name) && (!info || sig === f.sig)) return true;
    let html = '', url = '';
    try {
      if (TEXT.test(f.name)) {
        const j = await req(me.o, '/api/read-file', 'POST', { path: f.path, emp: me.id, tree: true }); f.path = j.path; if (again && j.text === f.text) return true; f.text = j.text; f.ts = Date.parse(j.mtime);
        html = /\.html?$/i.test(f.name) ? `<iframe sandbox="" title="${esc(f.name)}"></iframe>` : /\.(csv|tsv)$/i.test(f.name) ? (() => { const { rows } = H.csv(j.text, /\.tsv$/i.test(f.name)), tr = (r, c) => `<tr>${r.map((x) => `<${c}>${esc(x)}</${c}>`).join('')}</tr>`; return `<div class="csvw"><table><thead>${rows[0] ? tr(rows[0], 'th') : ''}</thead><tbody>${rows.slice(1, 400).map((r) => tr(r, 'td')).join('')}</tbody></table>${rows.length > 400 ? `<p class="s" style="padding:12px">${t('showing the first {n}', { n: 399 })}</p>` : ''}</div>`; })() : /\.txt$/i.test(f.name) ? `<pre>${esc(j.text)}</pre>` : `<div class="mdview">${H.doc(j.text)}</div>`;
      } else if (VIEW.test(f.name)) { const b = await bytes(f.path); url = b.url; f.path = b.path; f.ts = info && info.ts; html = /\.pdf$/i.test(f.name) ? `<iframe title="${esc(f.name)}" src="${url}"></iframe>` : IMG.test(f.name) ? `<img alt="${esc(f.name)}" src="${url}">` : /\.(mp3|m4a|wav|aac|ogg|flac)$/i.test(f.name) ? `<audio controls src="${url}"></audio>` : `<video controls src="${url}"></video>`; }
      else if (info) { f.ts = info.ts; html = `<div class="none"><span class="vz-ic">${I(icon(f.name))}</span><p>${t('This kind of file opens in its own program.')}</p><button class="btn btn-primary" data-a="ext">${t('Open')}</button><button class="btn btn-secondary" data-a="ext" data-rv="1">${t('Show in folder')}</button></div>`; }
      else return false;
    } catch (e) { if (!again && desk === me && info) fail(e); return false; }
    if (desk !== me || me.file !== f) { if (url) URL.revokeObjectURL(url); return true; }
    if (!again) f.sig = sig; else if (!TEXT.test(f.name)) f.sig = sig;
    const old = again && made.querySelector('.in'), y = old ? old.scrollTop : 0, had = old && new Set([...made.querySelectorAll('.mdview>:not(ul,ol,table,div),.mdview li,tbody>tr')].map((x) => x.outerHTML)); drop(); me.url = url;
    made.classList.add('vz-file'); made.__h = 'file'; made.innerHTML = `<header><button class="rb" data-a="list" title="${t('Close the file')}" aria-label="${t('Close the file')}">${I('x')}</button><div><h2 title="${esc(f.path)}">${esc(f.name)}</h2><p>${f.ts ? ago(f.ts) : ''}</p></div><button class="rb" data-a="wide" title="${t('Enlarge this panel')}" aria-label="${t('Enlarge this panel')}">${I('frame-corners')}</button><button class="rb" data-a="ext" title="${t('Open with the default app of this computer')}" aria-label="${t('Open with the default app of this computer')}">${I('arrow-square-out')}</button></header><div class="in">${html}</div>`;
    const bd = made.querySelector('.in'), fr = bd.querySelector('iframe[sandbox]'); if (fr) fr.srcdoc = f.text; bd.scrollTop = y;
    if (had) { const nw = [...bd.querySelectorAll('.mdview>:not(ul,ol,table,div),.mdview li,tbody>tr')].filter((x) => !had.has(x.outerHTML)); nw.forEach((x) => x.classList.add('vz-new')); if (nw.length && !nw.some((x) => x.offsetTop + x.offsetHeight > y && x.offsetTop < y + bd.clientHeight)) bd.scrollTo({ top: Math.max(0, nw[0].offsetTop - 60), behavior: calm.matches ? 'auto' : 'smooth' }); }
    return true;
  }
  async function file(p) {   // a file named in the chat
    if (!on || busy || mine.on || !(TEXT.test(p) || VIEW.test(p))) return false; const s = H.sel(); if (!s.id || s.pv) return false;
    if (!myDesk(H.here(), s.id)) sit(H.here(), s.id); return openFile(p);
  }

  let settleT = 0;
  const onWheel = (ev) => {   // two fingers sideways: look around
    if (mine.editing || ev.ctrlKey || Math.abs(ev.deltaX) <= Math.abs(ev.deltaY) * 1.2 || !ev.target.closest('#officeApp,#vz-dock,#vz-sky') && ev.target !== body) return;
    for (let n = ev.target; n && n !== app && n.nodeType === 1; n = n.parentNode) if (n.scrollWidth > n.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(n).overflowX) && !n.matches('.sidebar,.scroll')) return;
    ev.preventDefault(); if (mine.on) { if (mine.slide(mine.pos + ev.deltaX * .0024, 160)) { clearTimeout(settleT); settleT = setTimeout(() => mine.rest(), 260); } return; } turn(want + ev.deltaX * .0024, 160); clearTimeout(settleT); settleT = setTimeout(() => toStop(stop()), 260);
  };
  let drag = null;
  const onDown = (ev) => {
    if (mine.on) { const x = ev.target; if (ev.button || mine.editing || mine.zoomed || !(x === body || x.matches('#officeApp,.main,.work,#vz-sky,#vz-sky *') || x.closest('.vz-t :is(.board-h,header.p)') && !x.closest('button,a,input,select,textarea'))) return; drag = { x: ev.clientX, w: mine.pos, mine: true }; return; }   // by the empty space or by the top of a panel
    if ( ev.button || ev.target !== body && ev.target !== app && !ev.target.matches('.main,.work,.center,.comp')) return; drag = { x: ev.clientX, w: want }; body.classList.add('vz-turn');
  };
  const onMove = (ev) => { if (drag && drag.mine) { if (drag.on || Math.abs(ev.clientX - drag.x) > 5) { drag.on = true; body.classList.add('vz-turn'); mine.slide(drag.w - (ev.clientX - drag.x) * .0028); } } else if (drag) turn(drag.w - (ev.clientX - drag.x) * .0028, 120); };
  const onUp = () => { if (!drag) return; const d = drag; drag = null; body.classList.remove('vz-turn'); if (d.mine) { if (d.on) mine.rest(); return; } toStop(stop()); };
  const size = () => { W = innerWidth; Hh = innerHeight; cv.width = W; cv.height = Hh; if (W <= 1100 && on) { H.exit(); return; } place(); };
  const EV = [[window, 'keydown', onKeyFirst, { capture: true }], [window, 'keydown', onKey], [window, 'pointerdown', onHand, true], [window, 'resize', size], [window, 'wheel', onWheel, { passive: false }], [window, 'pointerdown', onDown], [window, 'pointermove', onMove, { passive: true }], [window, 'pointerup', onUp], [window, 'pointercancel', onUp], [app, 'pointerdown', guard, true], [app, 'mousedown', guard, true], [app, 'click', onPick, true], [window, 'click', onAway]];

  // ── your own Visions: the default one steps aside and comes back ──
  const mine = createMine({ H, t, esc, I, mk, app, body, $, vis, calm, req, fail, now, you, offs, off, plain, ago, icon, lines, marks, look: lk, sky: (tr, a) => { if (a !== undefined) lk.sway(a * .008); [[sky.firstChild, 7], [sky.lastChild, 11]].forEach(([e, k]) => { if (tr !== null) e.style.transition = tr; if (a !== undefined) e.style.transform = `translateX(${(-a * k).toFixed(1)}px)`; }); }, click: onClick, kb: () => kb, officeRows: () => offRows('data-off'), hush: () => { choose(null); if (sheet) shut(true); },
    rects: () => new Map([['people', $('.sidebar')], ['chat', [$('.center'), $('#projScreen')].find(vis)], ['board', $('.board')], ['now', now], ['you', you]].filter(([, e]) => vis(e)).map(([k, e]) => [k, e.getBoundingClientRect()])),
    leaveDefault() { if (wide >= 0) widen(-1); undesk(true); wake(); tight(0); clearTimeout(mv); mvEnd = 0; body.classList.remove('vz-move', 'vz-wide', 'vz-side'); [...new Set([...laid.map(([e]) => e), now, you, orb, $('.center'), $('#projScreen')])].forEach((e) => { if (e) { e.style.transform = e.style.transition = ''; e.classList.remove('vz-front'); } }); laid = []; CAM = []; PAN = []; },
    toDefault() { want = front = 2; if (!on || busy) return; place(); marks(); moving(60); if (!calm.matches) app.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' }); } });

  let token = 0;
  return {
    get on() { return on; }, event, refresh, who: () => { if (on && !busy) lk.draw(); }, place, turn, file, view, front: front_,
    async open() {
      if (on) return; const my = ++token; on = true; busy = 1; want = front = 2; W = innerWidth; Hh = innerHeight; cv.width = W; cv.height = Hh;
      body.prepend(sky); let show_ = true; try { show_ = localStorage.getItem('vision-legend') !== '0'; } catch {} legend(show_, false); body.append(cv, dock, leg); if (wUsed < 3) body.append(tip); [now, you, orb].forEach((e) => { e.style.opacity = '.01'; }); app.append(now, you, orb); body.classList.add('vz'); for (const [e, m] of plan()) if (e === now || e === you || e === orb) e.style.transform = m; drawNow(); drawYou(true); marks(); body.append(mine.pill); body.classList.add('vz-in'); moving(9000); const known = mine.start();
      await new Promise((ok) => { const t0 = performance.now(); let l = t0, good = 0; const f = (n) => { good = n - l < 34 ? good + 1 : 0; l = n; if (good > 2 || n - t0 > 900) ok(); else requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(ok, 1000); });   // everything is painted first (faint, in its place), until the frames run steady: then it only has to move
      if (my !== token) return;   // the glass is painted once, then it only moves
      await known; if (my !== token) return; const own = mine.saved, free = own ? () => {} : await morph(true); [now, you, orb].forEach((e) => { e.style.opacity = ''; }); if (my !== token) return; busy = 0; if (own) mine.begin(); else place(); free();
      EV.forEach(([e, n, f, o]) => e.addEventListener(n, f, o)); ro = new ResizeObserver(() => place()); [$('.sidebar'), $('.board'), $('.center'), $('#projScreen'), $('.comp')].forEach((e) => e && ro.observe(e)); loadYou(true); drawNow(); setTimeout(() => { if (my === token && on) lk.open(); }, 260);
    },
    async close() {
      if (!on) return; handOff(); lk.close(); H.micOff(); said = false; kb = false; choose(null); if (sheet) shut(true); const own = mine.on; if (own) { busy = 1; mine.leave(); } else { widen(-1); undesk(true); } const my = ++token; busy = 1; EV.forEach(([e, n, f, o]) => e.removeEventListener(n, f, o)); if (ro) ro.disconnect(); app.style.transition = ''; body.classList.remove('vz-in', 'vz-turn', 'vz-wide', 'vz-side'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      const free = own ? () => {} : await morph(false); if (my !== token) return; on = false; busy = 0; free(); body.classList.remove('vz'); still = false; [app, ...app.querySelectorAll('.sidebar,.board,.topbar,.comp,.center,#projScreen')].forEach((e) => { e.style.transform = e.style.transformOrigin = e.style.transition = ''; e.classList.remove('vz-front'); }); app.querySelectorAll('.vz-front').forEach((e) => e.classList.remove('vz-front')); if (own && !calm.matches) app.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380 }); [sky, cv, dock, leg, tip, mine.pill, now, you, orb].forEach((e) => e.remove()); beams = []; window.dispatchEvent(new Event('resize'));
    },
  };
}
