'use strict';
// The calendar of the scheduled tasks: what already started (from the messages the scheduler left) and what will start, one line per time.
// It only reads. The scheduler itself is in the Pro module "Scheduled tasks" and follows the same rules (nextRun).
const MAX = 400;   // per scheduled task
const DAY = 864e5;
function coming(sc, from, to, nowMs = Date.now()) {   // from, to: ms
  const next = Date.parse(sc.next_run || ''); if (!sc.enabled || !Number.isFinite(next)) return [];
  const out = [], add = (t, more) => { if (t >= from && t < to && out.length < MAX) out.push({ at: new Date(t).toISOString(), state: 'next', ...more }); };
  if (sc.kind === 'once') { add(next); return out; }
  if (sc.kind === 'interval') {   // many times a day: one line per day, with how many
    const step = Math.max(5, sc.every_min || 60) * 6e4; let t = next;
    if (t < from) t += Math.ceil((from - t) / step) * step;
    while (t < to && out.length < MAX) {
      const d = new Date(t), end = Math.min(to, new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime()), n = Math.ceil((end - t) / step);
      add(t, n > 1 ? { n } : {}); t += n * step;
    }
    return out;
  }
  const [h, m] = String(sc.at || '09:00').split(':').map(Number);
  const days = sc.kind === 'weekly' ? String(sc.days || '').split(',').filter((x) => x.trim() !== '').map(Number) : [0, 1, 2, 3, 4, 5, 6];
  add(next);   // the saved one first: it may be a late one that still waits for the office to open
  const s = new Date(Math.max(from, Math.min(next, nowMs)));
  for (let i = 0; out.length < MAX; i++) {
    const d = new Date(s.getFullYear(), s.getMonth(), s.getDate() + i, h || 0, m || 0), t = d.getTime(); if (t >= to || i > 400) break;
    if (t > next && t > nowMs && days.includes(d.getDay())) add(t);
  }
  return out;
}
// one office: q(sql, ...args) → rows
function officeCalendar(q, from, to) {
  const list = q('SELECT s.*, e.name AS employee, e.active AS emp_active FROM schedules s JOIN employees e ON e.id=s.employee_id ORDER BY s.id'), items = [];
  for (const sc of list) {
    for (const x of coming(sc, from, to)) items.push({ sid: sc.id, ...x });
    const t = Date.parse(sc.run_at || ''); if (sc.kind === 'once' && !sc.enabled && !sc.runs && t >= from && t < to) items.push({ sid: sc.id, at: new Date(t).toISOString(), state: t < Date.now() ? 'missed' : 'off' });
  }
  const seen = new Map();   // what started: many of the same task in one day become one line
  for (const r of q("SELECT ts, to_name, substr(text,1,300) AS text FROM messages WHERE kind='scheduled' AND ts>=? AND ts<? ORDER BY id DESC LIMIT 3000", new Date(from).toISOString(), new Date(to).toISOString()).reverse()) {
    const m = /^[^:\n]*: (.*) \[#(\d+)\]/.exec(r.text); if (!m) continue;
    const d = new Date(r.ts), k = `${m[2]}|${m[1]}|${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`, was = seen.get(k);
    if (was) { was.n = (was.n || 1) + 1; continue; }
    const x = { sid: Number(m[2]), at: r.ts, state: 'done', title: m[1], employee: r.to_name }; seen.set(k, x); items.push(x);
  }
  const tasks = list.map((s) => ({ id: s.id, emp: s.employee_id, employee: s.employee, active: !!s.emp_active, title: s.title, text: s.text, kind: s.kind, at: s.at, days: s.days, every_min: s.every_min, run_at: s.run_at, enabled: !!s.enabled, next_run: s.next_run, last_run: s.last_run, runs: s.runs, created_by: s.created_by }));
  return { tasks, items };
}
module.exports = { coming, officeCalendar, MAX_SPAN: 62 * DAY };
