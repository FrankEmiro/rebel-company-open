// A microphone in every text field: one small button that moves to the field you are in (or under the pointer),
// so nothing has to be added to the single windows. It uses the browser's own speech recognition, like the chat.
// Not shown where a secret or a code goes: what you say is processed by the browser's maker.
(() => {
  if (!SR) return;
  const SECRET = '#vlTxt,#vlN,#gCode,#gKey,#gModel,#cmdIn,#pPaste,#pAddr,#licCode,#licUrl,#fAllow,#fDeny,#hrLu,[data-nomic]';
  const OWN = '#txt,#pjAsk,#pjFb,.hrta textarea,.xterm textarea';   // these already have their own microphone, or are a terminal
  const ok = (e) => !!e && e.matches && e.matches('textarea,input:not([type]),input[type=text],input[type=search]') && !e.disabled && !e.readOnly && !e.matches(SECRET) && !e.matches(OWN);
  const css = document.createElement('style');
  css.textContent = `#micAny{position:fixed;z-index:1110;width:28px;height:28px;padding:0;border:0;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--text) 9%,var(--surface));color:var(--text);font-size:14px;cursor:pointer;opacity:.75;transition:opacity .15s,background .15s}
#micAny[hidden]{display:none}#micAny:hover{opacity:1}#micAny.rec{opacity:1;background:var(--error);color:#fff;animation:blink 1.2s ease-in-out infinite}.mic-pad{padding-right:40px!important}
@media (pointer:coarse){#micAny{width:34px;height:34px;font-size:16px}.mic-pad{padding-right:46px!important}}@media (prefers-reduced-motion:reduce){#micAny.rec{animation:none}}`;
  document.head.append(css);
  const b = document.createElement('button'); b.id = 'micAny'; b.type = 'button'; b.hidden = true; document.body.append(b);
  let over = null, at = null, run = null, tick = 0;   // over: under the pointer. at: where the button is. run: the dictation going on

  // a window can be drawn again while you speak: the same field is found again
  const again = (f) => { if (f.isConnected) return f; const n = f.id && document.getElementById(f.id); return n && ok(n) ? n : null; };
  // the part of the field you can see: a long text goes on below the edge of its window
  const seen = (f) => {
    const r = f.getBoundingClientRect(), v = { top: Math.max(0, r.top), bottom: Math.min(innerHeight, r.bottom), right: r.right, width: r.width, full: r.height };
    for (let n = f.parentElement; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).overflowY !== 'visible') { const c = n.getBoundingClientRect(); v.top = Math.max(v.top, c.top); v.bottom = Math.min(v.bottom, c.bottom); }
    v.height = v.bottom - v.top; return v;
  };
  const label = () => { const s = run ? _t('Stop dictation') : _t('Dictate with your voice'); if (b.title === s) return; b.title = s; b.setAttribute('aria-label', s); b.innerHTML = `<i class="ph-bold ph-${run ? 'stop' : 'microphone'}"></i>`; b.classList.toggle('rec', !!run); };
  function place() {
    const act = document.activeElement, f = run ? run.f : [over, act].find((e) => e && e.isConnected && ok(e)) || null;
    if (at && at !== f) at.classList.remove('mic-pad');
    label();
    at = f; if (!f) { b.hidden = true; clearInterval(tick); tick = 0; return; }
    if (!tick) tick = setInterval(place, 200);   // the panels move and the lists scroll
    f.classList.toggle('mic-pad', f === act || !!run);
    const r = seen(f), s = matchMedia('(pointer:coarse)').matches ? 34 : 28, area = f.tagName === 'TEXTAREA' && r.height > s + 16;
    const x = r.right - s - (area ? 12 : 5), y = area ? r.bottom - s - 10 : r.top + (r.height - s) / 2;
    const top = document.elementsFromPoint(x + s / 2, y + s / 2).find((e) => e !== b && !b.contains(e));   // scrolled away, or behind another window
    b.hidden = r.width < 90 || r.height < Math.min(s, r.full) * .8 || !top || !(top === f || (f.parentElement.contains(top) && top !== f.parentElement));
    b.style.left = `${Math.round(x)}px`; b.style.top = `${Math.round(y)}px`;
  }

  function write(k, said) {
    const f = again(k.f); if (!f) return end(false); k.f = f;
    const gap = k.pre && said && !/\s$/.test(k.pre) ? ' ' : '', tail = k.post && said && !/^\s/.test(k.post) ? ' ' : '', max = f.maxLength > 0 ? f.maxLength : Infinity;
    const head = (k.pre + gap + said).slice(0, Math.max(0, max - k.post.length - tail.length)), v = head + tail + k.post; if (f.value === v) return;
    f.value = v; k.wrote = true; if (document.activeElement === f) f.setSelectionRange(head.length, head.length);
    k.mine = true; f.dispatchEvent(new Event('input', { bubbles: true })); k.mine = false;
  }
  const base = (k) => { const f = k.f, here = document.activeElement === f ? f.selectionStart : f.value.length, to = document.activeElement === f ? f.selectionEnd : here; k.pre = f.value.slice(0, here); k.post = f.value.slice(to); };
  function listen(k) {
    const r = new SR(); k.r = r; k.from = k.n = 0; base(k);
    r.lang = LANG === 'it' ? 'it-IT' : 'en-US'; r.continuous = true; r.interimResults = true;
    r.onresult = (ev) => { if (run !== k) return; k.n = ev.results.length; let s = ''; for (let i = k.from; i < k.n; i++) s += `${ev.results[i][0].transcript.trim()} `; write(k, s.trim()); };
    r.onerror = (ev) => { if (run !== k || ev.error === 'no-speech' || ev.error === 'aborted') return; end(true); toast(ev.error === 'not-allowed' || ev.error === 'service-not-allowed' ? _t('Microphone blocked: allow the microphone for this site in the browser settings.') : _t('Microphone: {error}', { error: ev.error }), 'error'); };
    r.onend = () => { if (run !== k) return; if (k.stop) return end(true); try { const f = again(k.f); if (!f) return end(false); k.f = f; listen(k); } catch { end(true); } };   // the browser stops after a silence: it goes on until you press stop
    r.start();
  }
  function start(f) {
    if (wantMic) $('#btnMic').click(); pjMicStop(); hrMicStop();   // one microphone at a time
    if (document.activeElement !== f) { f.focus({ preventScroll: true }); f.setSelectionRange(f.value.length, f.value.length); }
    const k = run = { f }; try { listen(k); } catch (e) { end(false); toast(_t('Microphone: {message}', { message: e.message }), 'error'); } place();
  }
  // what was said is already in the field. "change" is what many fields wait for to save
  function end(save) {
    const k = run; if (!k) return; run = null; clearTimeout(k.late); try { k.r.onresult = k.r.onend = k.r.onerror = null; k.r.abort(); } catch {}
    if (save && k.wrote && k.f.isConnected) k.f.dispatchEvent(new Event('change', { bubbles: true })); place();
  }

  for (const n of ['pointerdown', 'mousedown']) b.addEventListener(n, (ev) => { ev.preventDefault(); ev.stopPropagation(); });   // the field keeps the cursor
  b.addEventListener('click', (ev) => {
    ev.stopPropagation(); if (!run) return at && start(at); if (run.stop) return end(true);
    const k = run; k.stop = true; k.late = setTimeout(() => { if (run === k) end(true); }, 1500); try { k.r.stop(); } catch { end(true); }   // the last words arrive just after
  });
  // pressing anything else, or Enter, closes the dictation first: a "Save" button finds the text complete
  addEventListener('pointerdown', (ev) => { if (run && !b.contains(ev.target) && ev.target !== run.f) end(true); }, true);
  addEventListener('keydown', (ev) => { if (!run) return; if (ev.key === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); end(true); } else if (ev.key === 'Tab' || (ev.key === 'Enter' && !ev.shiftKey)) end(true); }, true);
  addEventListener('input', (ev) => { const k = run; if (!k || k.mine || ev.target !== k.f) return; k.from = k.n; base(k); }, true);   // you correct by hand while it listens: it goes on from there
  addEventListener('pointerover', (ev) => { if (ev.pointerType === 'touch' || b.contains(ev.target)) return; const f = ok(ev.target) ? ev.target : null; if (f !== over) { over = f; place(); } }, true);
  addEventListener('focusin', (ev) => { if (ev.target !== over) over = null; place(); }); addEventListener('focusout', () => setTimeout(place, 0));
  addEventListener('scroll', () => { if (at) place(); }, { capture: true, passive: true }); addEventListener('resize', () => { if (at) place(); });
  addEventListener('hashchange', () => end(false)); addEventListener('pagehide', () => end(false));
})();
