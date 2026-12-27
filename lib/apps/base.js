// Ready for every page: call() runs an action of the app as the owner, el() makes elements whose text is always harmless (much of it is written by strangers),
// whenChanged() runs again when an agent changed something.
(() => {
  let n = 0, late = false; const waits = new Map(), changed = [];
  const writing = () => /^(TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName) || (document.activeElement && document.activeElement.tagName === 'INPUT' && document.activeElement.value) || document.querySelector('dialog[open]');
  const again = () => { if (writing()) { late = true; return; } late = false; changed.forEach((f) => f()); };   // never under the hands of who is writing
  setInterval(() => { if (late) again(); }, 1500);
  addEventListener('message', (e) => {
    if (e.source !== parent || !e.data) return;
    if (typeof e.data.theme === 'string') { const s = document.createElement('style'), o = document.getElementById('rebel-theme'); s.id = 'rebel-theme'; s.textContent = e.data.theme; if (o) o.remove(); document.head.append(s); return; }   // light or dark changed while the page is open
    if (typeof e.data.scroll === 'number') return scrollBy({ top: e.data.scroll, behavior: 'smooth' });
    if (e.data.changed) return again();
    const w = waits.get(e.data.n); if (!w) return; waits.delete(e.data.n); if (e.data.error) w[1](new Error(e.data.error)); else w[0](e.data.value);
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('dialog[open]')) parent.postMessage({ esc: true }, '*'); });
  window.call = (action, data = {}) => new Promise((ok, no) => { waits.set(++n, [ok, no]); parent.postMessage({ n, action, data }, '*'); });
  window.printText = (text) => parent.postMessage({ print: String(text) }, '*');   // prints a text, or saves it as a PDF
  window.whenChanged = (f) => changed.push(f);
  window.el = (name, props = {}, ...kids) => {
    const [t, ...c] = name.split('.'), e = document.createElement(t || 'div'); if (c.length) e.className = c.join(' ');
    for (const [k, v] of Object.entries(props)) {
      if (k.startsWith('on')) e[k] = v;
      else if (k === 'value') e.value = v;
      else if (k === 'href') { if (/^https?:\/\//i.test(v)) { e.href = v; e.onclick = (ev) => { ev.preventDefault(); parent.postMessage({ open: v }, '*'); }; } }
      else if (v !== undefined && v !== false) e.setAttribute(k, v === true ? '' : v);
    }
    e.append(...kids.flat(9).filter((x) => x !== null && x !== undefined && x !== false)); return e;
  };
})();
