// Rebel Company inside Claude Code: a line with the numbers, notifications, a panel and the /rebel commands.
// It talks only to the app on this computer. Nothing changes without a question that the person at the keyboard answers.
import { baseUrl, clip, get, post, appLang, snapshot, ownerMessages, needsApp, describe, decide, findEmployee, counts } from './api.js'
import { TEXT, fill } from './text.js'
import { panel } from './panel.js'

const PANE = 'rebel'
const EVERY = 15000
const NIGHT = '/api/plugin/pro-night-shift'
const SCHEDULED = '/api/plugin/pro-scheduled'
const ACTIVITY = '/api/plugin/pro-activity'

let base = '', lang = 'en', snap = null, down = false, night = null, messages = []
let tab = 'approvals', target = null, seen = null, timer = null

const t = (k, v) => fill(TEXT[lang][k], v)
const say = (text) => ({ text, isTextDisplayOnly: true })   // shown to the person, not read by Claude

export function register(on) {
  on('session.start', async ($, e, next) => {
    base = baseUrl(await $.env.get('REBEL_URL'), await $.env.get('REBEL_PORT'))
    await $.command.register({ name: 'rebel', description: 'Rebel Company: see, approve and delegate to your team of agents', argumentHint: '[status | approve N | ask <name> <text> | help]' })
    await refresh(tools($), true)
    if (timer) timer.cancel()
    timer = $.clock.every(EVERY, async () => { await refresh(tools($), false) })
    return next(e)
  })

  on('command.run', { command: 'rebel' }, async ($, e) => {
    const io = tools($)
    if (!base) base = baseUrl(await $.env.get('REBEL_URL'), await $.env.get('REBEL_PORT'))
    await refresh(io, false)
    if (down) return say(t('off'))
    try { return await command(io, String(e.args || '').trim()) }
    catch (err) { return say(t('failedReq', { error: err.message })) }
  })

  on('ui.render', { component: 'Pane' }, async ($, e, next) => {
    if (e.requestId !== PANE) return next(e)
    const ui = $.ui.resolve(e)
    const redraw = () => $.ui.invalidate('ui.render')
    if (down || !snap) return ui.Box({ children: [ui.Text({ children: [t('off')] })] })
    const now = await $.clock.now()
    return panel(ui, { snap, t, tab, target, night, messages, ago: (ts) => ago(ts, now) }, {
      tab: async (id) => {
        tab = id; target = null
        if (id === 'messages') messages = await ownerMessages(tools($).http, base, snap, 24, await $.clock.now())
        redraw()
      },
      answer: (a, what) => { later(tools($), answer(tools($), a, what)) },
      pick: async (emp) => {
        target = emp; redraw()
        await $.ui.focus({ requestId: PANE, key: `say-${emp.office}-${emp.id}` })   // the cursor goes into the field, not into the chat
      },
      send: (value) => {
        const emp = target, text = String(value || '').trim()
        target = null
        if (emp && text) later(tools($), give(tools($), emp, text))
        redraw()
      },
      refresh: async () => { await refresh(tools($), false); redraw() },
    })
  })
}

// the Claude Code calls the functions below need, written in full as the mods API wants
function tools($) {
  return {
    http: (url, init) => $.http.fetch(url, init),
    ask: (question, options) => $.ui.ask(question, options),
    toast: (text) => $.ui.toast(text),
    status: (text) => $.ui.status(text),
    log: (text) => $.ui.log(text),
    open: () => $.ui.open({ id: PANE, title: 'Rebel Company', focus: true, closeOnEscape: true }),
    redraw: () => $.ui.invalidate('ui.render'),
    now: () => $.clock.now(),
  }
}

async function refresh(io, first) {
  let nextSnap
  try {
    nextSnap = await snapshot(io.http, base)
    if (first || down) lang = await appLang(io.http, base)
  } catch {
    down = true; snap = null
    await io.status('off')
    return
  }
  down = false; snap = nextSnap
  try { const n = await get(io.http, base, NIGHT + '/state'); night = n.missing ? null : n } catch { night = null }
  const c = counts(snap)
  await io.status(t('status', c))

  // notifications: only what is new since the last look
  const now = await io.now()
  const current = {
    approvals: snap.approvals.map((a) => `${a.office}:${a.p.id}`),
    review: snap.board.filter((x) => x.t.status === 'review').map((x) => `${x.office}:${x.t.id}`),
    reports: Object.fromEntries(snap.offices.map((o) => [o.id, o.last_report])),
  }
  if (seen) {
    for (const a of snap.approvals) if (!seen.approvals.includes(`${a.office}:${a.p.id}`)) await io.toast(t('newApproval', { name: a.p.from_name }))
    for (const x of snap.board) if (x.t.status === 'review' && !seen.review.includes(`${x.office}:${x.t.id}`)) await io.toast(t('newReview', { title: clip(x.t.title, 80) }))
    const fresh = snap.offices.filter((o) => o.last_report && o.last_report !== seen.reports[o.id]).map((o) => o.id)
    if (fresh.length) {
      messages = await ownerMessages(io.http, base, snap, 24, now)
      for (const m of messages.filter((x) => fresh.includes(x.office) && x.ts > (seen.reports[x.office] || '')).slice(0, 3)) await io.toast(t('newMessage', { name: m.from, text: clip(m.text, 100) }))
    }
  } else if (first && night && night.log && night.log.runs && night.log.runs.length && now - Date.parse(night.log.runs[night.log.runs.length - 1].ended) < 24 * 3600e3) {
    const done = night.log.runs.filter((r) => r.status === 'done').length
    await io.toast(t('nightSummary', { done, failed: night.log.runs.length - done }))
  }
  seen = current
  await io.redraw()
}

// A button or a field has a few seconds to answer, the person has all the time they want: the question runs on its own
function later(io, work) {
  // opening the pane again gives it back the keyboard, which the question had taken
  work.then(async (r) => { await io.toast(r); io.redraw(); await io.open() }).catch(async (err) => { await io.toast(t('failedReq', { error: err.message })) })
}

// ---------- text views ----------
function approvalsText() {
  const head = t('approvals', { n: snap.approvals.length })
  if (!snap.approvals.length) return head + '\n  ' + t('none')
  return head + '\n' + snap.approvals.map((a) => describe(a.p) + `\n  [${a.officeName}]` + (needsApp(a.p) ? '\n  ' + t('appOnly') : '')).join('\n\n')
}
function boardText(perStatus) {
  const out = [t('board', { n: snap.board.length })]
  for (const st of ['review', 'blocked', 'doing', 'todo']) {
    const l = snap.board.filter((x) => x.t.status === st)
    if (!l.length) continue
    out.push(`  ${t(st)} (${l.length})`)
    for (const { officeName, t: task } of l.slice(0, perStatus)) out.push(`    #${task.id} [${officeName}] ${clip(task.title, 80)}${task.assignee ? ' · ' + task.assignee : ''}`)
    if (l.length > perStatus) out.push('    ' + t('more', { n: l.length - perStatus }))
  }
  if (!snap.board.length) out.push('  ' + t('none'))
  return out.join('\n')
}
const ago = (ts, now) => { const m = Math.round((now - Date.parse(ts)) / 60000); return m < 60 ? `${m} min` : m < 2880 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} d` }
function messagesText(list, now) {
  const out = [t('messages', { h: 24, n: list.length })]
  if (!list.length) out.push('  ' + t('none'))
  for (const m of list.slice(0, 10)) out.push(`  ${ago(m.ts, now)} [${m.officeName}] ${m.from}: ${clip(m.text, 220)}`)
  if (list.length > 10) out.push('  ' + t('more', { n: list.length - 10 }))
  return out.join('\n')
}
const teamText = () => [t('team', { n: snap.team.length }), ...snap.team.map((e) => `  ${e.working ? '●' : '○'} ${e.name} [${e.office}] ${e.working ? t('working') : t('idle')}`)].join('\n')
const nightText = (n) => [t('nightList', { state: n.cfg.enabled ? t('on') : t('offState'), n: n.jobs.length }), ...n.jobs.map((j) => `  ${j.status === 'done' ? '✔' : j.status === 'failed' ? '✘' : '·'} ${clip(j.title, 80)} · ${t(j.status)}`)].join('\n')

// ---------- actions: each one asks first ----------
async function confirmed(io, question) {
  try { return (await io.ask(question, [t('no'), t('yes')])) === t('yes') } catch { return false }   // closed, or nobody to answer
}

async function answer(io, a, what) {
  if (what === 'approve' && needsApp(a.p)) return t('appOnly')
  const shown = describe(a.p) + `\n[${a.officeName}]`
  await io.log(shown)
  if (!(await confirmed(io, t(what === 'approve' ? 'confirmApprove' : 'confirmReject', { d: clip(shown, 400) })))) return t('cancelled')
  try { await decide(io.http, base, a, what) } catch (err) { return t('failedReq', { error: err.message }) }
  await refresh(io, false)
  return t(what === 'approve' ? 'approved' : 'rejected')
}

async function give(io, emp, text) {
  await io.log(`→ ${emp.name} [${emp.officeName}]: ${text}`)
  if (!(await confirmed(io, t('confirmAsk', { name: emp.name, office: emp.officeName, text: clip(text, 300) })))) return t('cancelled')
  const r = await post(io.http, base, '/api/send', { to: emp.name, text }, emp.office)
  return t(r.office_open === false ? 'sentClosed' : 'sent', { name: emp.name })
}

// the employee named at the start of the arguments (asks which office when two have the same name)
async function who(io, args) {
  const { matches, rest } = findEmployee(snap.team, args)
  if (!matches.length) return { error: t('noEmployee', { names: snap.team.map((e) => e.name).join(', ') }) }
  let emp = matches[0]
  if (matches.length > 1) {
    const labels = matches.map((e) => `${e.name} @ ${e.officeName}`)
    let chosen
    try { chosen = await io.ask(t('which'), labels) } catch { return { error: t('cancelled') } }
    emp = matches[labels.indexOf(chosen)]
    if (!emp) return { error: t('cancelled') }
  }
  if (!rest) return { error: t('needText') }
  return { emp, rest }
}

async function command(io, args) {
  const [word = '', ...more] = args.split(/\s+/)
  const tail = args.slice(word.length).trim()
  const sub = word.toLowerCase()

  if (!sub) {
    const placed = await io.open()
    if (placed && placed.isPlaced === false) return say([t('status', counts(snap)), '', approvalsText(), '', boardText(8)].join('\n'))
    return {}
  }
  if (sub === 'status') return say(t('status', counts(snap)))
  if (sub === 'approvals') return say(approvalsText())
  if (sub === 'board') return say(boardText(12))
  if (sub === 'messages') return say(messagesText(await ownerMessages(io.http, base, snap, 24, await io.now()), await io.now()))
  if (sub === 'team') return say(teamText())

  if (sub === 'approve' || sub === 'reject') {
    const [num, office] = String(more[0] || '').replace('#', '').split('@')
    const found = snap.approvals.filter((a) => String(a.p.id) === num && (!office || a.office === office))
    if (!found.length) return say(t('notFound', { id: num || '?' }))
    let a = found[0]
    if (found.length > 1) {
      const labels = found.map((x) => `#${x.p.id} @ ${x.officeName}`)
      let chosen
      try { chosen = await io.ask(t('which'), labels) } catch { return say(t('cancelled')) }
      a = found[labels.indexOf(chosen)]
      if (!a) return say(t('cancelled'))
    }
    return say(await answer(io, a, sub))
  }

  if (sub === 'ask') {
    const w = await who(io, tail)
    return say(w.error || await give(io, w.emp, w.rest))
  }

  // ----- Pro: they work only when the module is installed in the app -----
  if (sub === 'tonight' || sub === 'night') {
    if (!night) return say(t('locked', { feature: t('featNight') }))
    if (sub === 'night') return say(nightText(night) + '\n\n' + t('addNight'))
    const w = await who(io, tail)
    if (w.error) return say(w.error)
    if (!(await confirmed(io, t('confirmTonight', { name: w.emp.name, office: w.emp.officeName, text: clip(w.rest, 300) })))) return say(t('cancelled'))
    const r = await post(io.http, base, NIGHT + '/jobs', { office: w.emp.office, employee: w.emp.id, title: clip(w.rest, 80), text: w.rest }, w.emp.office)
    night = r
    return say(t(r.cfg && r.cfg.enabled ? 'tonightOk' : 'tonightOff'))
  }

  if (sub === 'schedule') {
    // the module answers only for an office, so the check needs one too
    const probe = await get(io.http, base, SCHEDULED + '/schedules?employee=0', snap.offices[0] && snap.offices[0].id)
    if (probe.missing) return say(t('locked', { feature: t('featSchedule') }))
    const w = await who(io, tail)
    if (w.error) return say(w.error)
    const m = w.rest.match(/^([01]?\d|2[0-3]):([0-5]\d)\s+([\s\S]+)$/)
    if (!m) return say(t('scheduleUse'))
    const at = `${m[1].padStart(2, '0')}:${m[2]}`, text = m[3].trim()
    if (!(await confirmed(io, t('confirmSchedule', { at, name: w.emp.name, office: w.emp.officeName, text: clip(text, 300) })))) return say(t('cancelled'))
    await post(io.http, base, SCHEDULED + '/schedules', { employee_id: w.emp.id, title: clip(text, 80), text, kind: 'daily', at, enabled: 1 }, w.emp.office)
    return say(t('scheduled', { at }))
  }

  if (sub === 'report') {
    const r = await get(io.http, base, ACTIVITY + '/report')
    return say(r.missing ? t('locked', { feature: t('featReport') }) : r.text)
  }

  return say(t('help'))
}
