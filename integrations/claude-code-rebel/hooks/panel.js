// How the /rebel panel looks. Drawing only: the element builders and what each button does come from the caller.
import { clip, counts, describe, needsApp } from './api.js'

const BRAND = '#818cf8'   // the app's violet, light enough for a dark terminal
const TONE = { review: '#38bdf8', blocked: '#f87171', doing: '#fbbf24', todo: '#a3a3a3' }
const HEX = /^#[0-9a-f]{6}$/i

export function panel(ui, v, on) {
  const { Box, Text, Button, Input } = ui
  const { snap, t, tab } = v
  const txt = (children, props) => Text({ ...props, children: Array.isArray(children) ? children : [children] })
  const row = (children, props) => Box({ flexDirection: 'row', columnGap: 1, ...props, children })
  const col = (children, props) => Box({ flexDirection: 'column', ...props, children })
  const cell = (width, child) => Box({ width, flexShrink: 0, children: [child] })
  const grow = (child) => Box({ flexGrow: 1, flexShrink: 1, children: [child] })
  const officeColor = (id) => { const o = snap.offices.find((x) => x.id === id); return o && HEX.test(o.color || '') ? o.color : BRAND }
  const empty = (key) => txt(t(key), { dimColor: true })
  const chip = (mark, n, label, color) => txt(`${mark} ${n} ${label}`, n ? { color, bold: true } : { dimColor: true })

  const c = counts(snap)
  const head = row([
    txt('REBEL COMPANY', { color: BRAND, bold: true }),
    row([chip('●', c.working, t('nWorking'), 'success'), chip('▲', c.approve, t('nApprove'), 'warning'), chip('◆', c.review, t('nReview'), TONE.review)], { columnGap: 3 }),
  ], { justifyContent: 'space-between', flexWrap: 'wrap' })

  const tabs = [['approvals', t('tApprovals') + (c.approve ? ` (${c.approve})` : ''), '1'], ['board', t('tBoard'), '2'], ['messages', t('tMessages'), '3'], ['team', t('tTeam'), '4'], ['night', t('tNight'), '5']]
  const nav = row(tabs.map(([id, label, hotkey]) => Button({
    key: 'tab-' + id, hotkey, plain: true, dimColor: tab !== id,
    label: tab === id ? `▸ ${label.toUpperCase()}` : label,
    onPress: () => on.tab(id),
  })), { columnGap: 3, flexWrap: 'wrap' })

  const body = []
  if (tab === 'approvals') {
    if (!snap.approvals.length) body.push(empty('noApprovals'))
    for (const a of snap.approvals.slice(0, 8)) {
      const [first, ...rest] = describe(a.p).split('\n')
      body.push(col([
        row([txt(first, { bold: true }), txt(a.officeName, { color: officeColor(a.office) })], { justifyContent: 'space-between', flexWrap: 'wrap' }),
        ...(rest.length ? [txt(rest.slice(0, 7).join('\n'))] : []),
        needsApp(a.p) ? txt(t('appOnly'), { color: 'warning' }) : row([
          Button({ key: `ok-${a.office}-${a.p.id}`, label: '✔ ' + t('approve'), variant: 'primary', onPress: () => on.answer(a, 'approve') }),
          Button({ key: `no-${a.office}-${a.p.id}`, label: '✘ ' + t('reject'), onPress: () => on.answer(a, 'reject') }),
        ], { columnGap: 2, marginTop: 1 }),
      ], { borderStyle: 'round', borderColor: officeColor(a.office), paddingX: 1 }))
    }
  } else if (tab === 'board') {
    for (const st of ['review', 'blocked', 'doing', 'todo']) {
      const list = snap.board.filter((x) => x.t.status === st)
      if (!list.length) continue
      body.push(col([
        txt(`■ ${t(st)} (${list.length})`, { color: TONE[st], bold: true }),
        ...list.slice(0, 6).map(({ office, t: task }) => row([
          txt('▌', { color: officeColor(office) }),
          cell(5, txt(`#${task.id}`, { dimColor: true })),
          grow(txt(clip(task.title, 90), { wrap: 'truncate-end' })),
          cell(14, txt(clip(task.assignee || '', 14), { dimColor: true, wrap: 'truncate-end' })),
        ])),
        ...(list.length > 6 ? [txt('  ' + t('more', { n: list.length - 6 }), { dimColor: true })] : []),
      ]))
    }
    if (!body.length) body.push(empty('noTasks'))
  } else if (tab === 'messages') {
    if (!v.messages.length) body.push(empty('noMessages'))
    for (const m of v.messages.slice(0, 10)) body.push(col([
      row([txt(m.from, { color: officeColor(m.office), bold: true }), txt(`${m.officeName} · ${v.ago(m.ts)}`, { dimColor: true })]),
      txt(clip(m.text, 240), { maxLines: 3 }),
    ]))
    if (v.messages.length > 10) body.push(txt(t('more', { n: v.messages.length - 10 }), { dimColor: true }))
  } else if (tab === 'team') {
    // one block per office, so that the office is read once and not on every row
    for (const o of snap.offices) {
      const people = snap.team.filter((e) => e.office === o.id)
      if (!people.length) continue
      body.push(col([
        txt(o.name.toUpperCase(), { color: officeColor(o.id), bold: true }),
        ...people.slice(0, 30).map((emp) => row([
          txt(emp.working ? '●' : '○', emp.working ? { color: 'success' } : { dimColor: true }),
          cell(22, txt(clip(emp.name, 22), { bold: emp.working, wrap: 'truncate-end' })),
          cell(20, txt((emp.working ? t('working') : t('idle')) + (emp.pending ? ' · ' + t('queued', { n: emp.pending }) : ''), emp.working ? { color: 'success' } : { dimColor: true })),
          Button({ key: `ask-${emp.office}-${emp.id}`, label: '✎ ' + t('ask'), plain: true, dimColor: true, onPress: () => on.pick(emp) }),
        ])),
      ]))
    }
    if (!body.length) body.push(empty('noTeam'))
  } else if (!v.night) body.push(txt('🔒 ' + t('locked', { feature: t('featNight') }), { color: 'warning' }))
  else {
    const n = v.night
    body.push(col([
      txt(t('nightList', { state: n.cfg.enabled ? t('on') : t('offState'), n: n.jobs.length }), { bold: true, color: n.cfg.enabled ? 'success' : 'warning' }),
      ...n.jobs.map((j) => row([
        txt(j.status === 'done' ? '✔' : j.status === 'failed' ? '✘' : '·', { color: j.status === 'done' ? 'success' : j.status === 'failed' ? 'error' : BRAND }),
        grow(txt(clip(j.title, 80), { wrap: 'truncate-end' })),
        txt(t(j.status), { dimColor: true }),
      ])),
    ]))
    body.push(txt(t('addNight'), { dimColor: true }))
  }

  // the field to write a job sits above the list, where it is seen without scrolling
  const field = tab === 'team' && v.target ? [col([
    txt(t('typeHere', { name: v.target.name }), { bold: true }),
    Input({ key: `say-${v.target.office}-${v.target.id}`, autoFocus: true, label: '›', placeholder: t('typePlaceholder'), submitLabel: t('send'), onSubmit: (value) => on.send(value) }),
  ], { borderStyle: 'round', borderColor: BRAND, paddingX: 1 })] : []

  return col([
    head,
    col([nav], { borderStyle: 'single', borderColor: BRAND, borderDimColor: true, paddingX: 1 }),
    ...field,
    col(body, { rowGap: 1 }),
    row([Button({ key: 'refresh', label: t('refresh'), hotkey: 'r', plain: true, dimColor: true, onPress: () => on.refresh() })], { marginTop: 1 }),
  ])
}
