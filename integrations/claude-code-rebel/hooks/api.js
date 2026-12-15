// Rebel Company mod: everything that talks to the app on this computer. No Claude Code calls here: the caller passes
// `http(url, init)`, so this file can be tested on its own.

export const BASE_DEFAULT = 'http://127.0.0.1:4377'
const LOCAL = /^http:\/\/(127\.0\.0\.1|localhost|\[::1\]):\d+$/

export const baseUrl = (url, port) => {
  const b = String(url || `http://127.0.0.1:${port || 4377}`).replace(/\/+$/, '')
  return LOCAL.test(b) ? b : BASE_DEFAULT   // only this computer, whatever the environment says
}

export const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s }
export const q = encodeURIComponent

// GET: parsed JSON, or { missing: true } when the route does not exist (a Pro module that is not installed)
export async function get(http, base, path, office) {
  const r = await http(base + path, office ? { method: 'GET', headers: { 'x-office': office } } : { method: 'GET' })
  if (r.status === 404) return { missing: true }
  if (!r.ok) throw new Error(errorOf(r))
  return JSON.parse(r.text)
}

export async function post(http, base, path, body, office) {
  const headers = { origin: base, 'content-type': 'application/json' }
  if (office) headers['x-office'] = office
  const r = await http(base + path, { method: 'POST', headers, body: JSON.stringify(body || {}) })
  if (r.status === 404) return { missing: true }
  if (!r.ok) throw new Error(errorOf(r))
  try { return JSON.parse(r.text) } catch { return {} }
}
const errorOf = (r) => { try { return JSON.parse(r.text).error || `HTTP ${r.status}` } catch { return `HTTP ${r.status}` } }

// the language of the app (the page carries it), so the mod speaks the same one
export async function appLang(http, base) {
  try { const r = await http(base + '/', { method: 'GET' }); return /window\.__LANG="it"/.test(r.text) ? 'it' : 'en' } catch { return 'en' }
}

// what is happening in all the offices of this computer
export async function snapshot(http, base) {
  const list = await get(http, base, '/api/offices')
  const offices = list.filter((o) => o && o.id && !o.remote && o.root !== undefined)
  const snap = { offices: [], approvals: [], board: [], team: [], working: 0, at: 0 }
  for (const o of offices) {
    let s
    try { s = await get(http, base, '/api/state?office=' + q(o.id)) } catch { continue }
    snap.offices.push({ id: o.id, name: o.name, color: o.color || '', last_report: o.last_report || '', open: !!o.open })
    snap.working += o.working || 0
    for (const p of s.proposals || []) snap.approvals.push({ office: o.id, officeName: o.name, p })
    for (const t of s.tasks || []) if (['review', 'blocked', 'doing', 'todo'].includes(t.status)) snap.board.push({ office: o.id, officeName: o.name, t })
    for (const e of s.employees || []) if (e.active) snap.team.push({ office: o.id, officeName: o.name, id: e.id, name: e.name, role: e.role || '', working: !!e.working, pending: e.pending || 0, activity: e.activity || '', engine: e.engine || 'claude' })
  }
  return snap
}

// last messages the agents wrote to the owner
export async function ownerMessages(http, base, snap, hours, now, officeIds) {
  const since = now - hours * 3600e3, out = []
  for (const o of snap.offices) {
    if (officeIds && !officeIds.includes(o.id)) continue
    if (!o.last_report || Date.parse(o.last_report) < since) continue
    for (const e of snap.team.filter((x) => x.office === o.id)) {
      let rows
      try { rows = await get(http, base, `/api/messages?employee=${e.id}&office=${q(o.id)}`) } catch { continue }
      if (!Array.isArray(rows)) continue
      for (const m of rows) if (m.to_name === 'utente' && m.from_name === e.name && !String(m.text).startsWith('[ctx:') && Date.parse(m.ts) >= since) out.push({ office: o.id, officeName: o.name, from: m.from_name, ts: m.ts, text: m.text })
    }
  }
  return out.sort((a, b) => Date.parse(b.ts) - Date.parse(a.ts))
}

// a request that needs the owner's key passphrase: it can be approved only in the app
export const needsApp = (p) => !!(p.payload && Array.isArray(p.payload.steps) && p.payload.steps.some((s) => s.type === 'protected'))

// every field of what would be applied, so that nothing is approved without having been shown
export function describe(p) {
  const fields = (o) => Object.entries(o || {})
    .filter(([k, v]) => k !== 'type' && v !== '' && v !== null && v !== undefined && !(Array.isArray(v) && !v.length))
    .map(([k, v]) => `${k}: ${clip(typeof v === 'object' ? JSON.stringify(v) : v, k === 'paths' ? 600 : 220)}`)
  const lines = [`#${p.id} ${p.kind}${p.target ? ' ' + p.target : ''} · ${p.from_name}${p.risk ? ' · risk: ' + p.risk : ''}`]
  if (p.why) lines.push('  ' + clip(p.why, 300))
  const steps = p.payload && p.payload.steps
  if (Array.isArray(steps)) steps.forEach((s, i) => lines.push(`  ${i + 1}. ${s.type}`, ...fields(s).map((x) => '       ' + x)))
  else lines.push(...fields(p.payload).map((x) => '  ' + x))
  return lines.join('\n')
}

export async function decide(http, base, a, what) {
  const steps = a.p.payload && a.p.payload.steps
  const body = what === 'approve' && Array.isArray(steps) ? { steps: steps.map((_, i) => i) } : {}
  return post(http, base, `/api/proposals/${a.p.id}/${what}`, body, a.office)
}

// "Luca do this" / "Viral Video Director@marketing do that": the longest employee name at the start wins
export function findEmployee(team, args) {
  const text = String(args || '').trim(), low = text.toLowerCase()
  const byLength = [...team].sort((a, b) => b.name.length - a.name.length)
  for (const e of byLength) {
    const n = e.name.toLowerCase()
    if (!low.startsWith(n) || !(low.length === n.length || /[\s@:,]/.test(low[n.length]))) continue
    let rest = text.slice(n.length), office = null
    if (rest[0] === '@') {
      const o = team.map((x) => x.office).sort((a, b) => b.length - a.length).find((x) => rest.slice(1).toLowerCase().startsWith(x.toLowerCase()))
      if (o) { office = o; rest = rest.slice(1 + o.length) }
    }
    const same = team.filter((x) => x.name.toLowerCase() === n && (!office || x.office === office))
    return { matches: same, rest: rest.replace(/^[\s:,]+/, '') }
  }
  return { matches: [], rest: text }
}

export const counts = (snap) => ({
  approve: snap.approvals.length,
  review: snap.board.filter((x) => x.t.status === 'review').length,
  blocked: snap.board.filter((x) => x.t.status === 'blocked').length,
  working: snap.working,
})
