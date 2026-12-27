#!/usr/bin/env node
'use strict';
// Command the employees use (via Bash) to talk to colleagues, the board and the owner.
const URL_ = process.env.OFFICE_URL;
const TOKEN = process.env.OFFICE_TOKEN;
const ME = process.env.OFFICE_EMPLOYEE;
const HOPS = Number(process.env.OFFICE_HOPS) || 0;
// Claude Code hooks of a phone / terminal session: the colleagues' queued messages reach the open session without closing it.
//  hook-inbox (UserPromptSubmit): when the owner writes, the queued messages are added to what Claude reads.
//  hook-stop (Stop): when Claude finishes an answer and messages are waiting, it goes on and handles them.
// They never fail loudly (a hook error would get in the way of the session): any problem = no output, exit 0.
//  hook-wait (asyncRewake, with a recent Claude Code): runs in the background while the session is idle; when messages arrive it hands them
//    over and exits with code 2, which wakes the session (no keyboard needed). Only the newest waiter of a session stays; it ends by itself
//    when the employee goes back to the office.
if (process.argv[2] === 'hook-wait') {
  (async () => {
    try { require('fs').readFileSync(0, 'utf8'); } catch {}
    if (!URL_ || !TOKEN || !ME) process.exit(0);
    const w = `${process.pid}-${Date.now().toString(36)}`, born = Date.now();
    let fails = 0;
    while (Date.now() - born < 7 * 86400e3) {
      let j = null;
      try {
        const r = await fetch(`${URL_}/api/h/wait?from=${encodeURIComponent(ME)}&w=${w}`, { headers: { 'x-office-token': TOKEN, 'x-office': process.env.OFFICE_ID || '' }, signal: AbortSignal.timeout(70000) });
        j = r.ok ? await r.json() : null;
        if (r.status === 401 || r.status === 400) process.exit(0);   // another installation / employee gone: nothing to wait for
      } catch {}
      if (!j) { if (++fails > 2880) process.exit(0); await new Promise((ok) => setTimeout(ok, 15000)); continue; }   // the office is restarting: try again (up to ~12 h)
      fails = 0;
      if (j.stop) process.exit(0);
      if (Array.isArray(j.messages) && j.messages.length) {
        const text = `Messages that arrived for you while you were in this session (already marked as read):\n\n${j.messages.map((m) => `--- from ${m.from}${m.task ? ` · task #${m.task}` : ''} (${String(m.ts).slice(11, 16)}) ---\n${m.text}`).join('\n\n')}\n\nHandle them now (answer colleagues with the msg command if needed; tell the owner briefly what arrived and what you did).`;
        await new Promise((ok) => process.stderr.write(text, ok));
        process.exit(2);
      }
    }
    process.exit(0);
  })();
  return;
}
if (process.argv[2] === 'hook-inbox' || process.argv[2] === 'hook-stop') {
  const kind = process.argv[2];
  (async () => {
    try {
      let input = ''; try { input = require('fs').readFileSync(0, 'utf8'); } catch {}
      if (!URL_ || !TOKEN || !ME) return;
      const r = await fetch(`${URL_}/api/h/inbox?from=${encodeURIComponent(ME)}`, { headers: { 'x-office-token': TOKEN, 'x-office': process.env.OFFICE_ID || '' }, signal: AbortSignal.timeout(5000) });
      if (!r.ok) return;
      const q = await r.json();
      if (!Array.isArray(q) || !q.length) return;
      const text = `Messages that arrived for you while you were in this session (already marked as read):\n\n${q.map((m) => `--- from ${m.from}${m.task ? ` · task #${m.task}` : ''} (${String(m.ts).slice(11, 16)}) ---\n${m.text}`).join('\n\n')}`;
      const out = (o) => new Promise((ok) => process.stdout.write(JSON.stringify(o), ok));   // wait for the write: on a pipe it is asynchronous
      if (kind === 'hook-inbox') await out({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: `${text}\n\nTake them into account (answer colleagues with the msg command if needed) together with what the owner just wrote.` } });
      else { void input; await out({ decision: 'block', reason: `${text}\n\nHandle them now (answer colleagues with the msg command if needed; tell the owner briefly what arrived and what you did).` }); }
    } catch {}
  })().finally(() => { process.exitCode = 0; setTimeout(() => process.exit(0), 8000).unref(); });
  return;
}
if (!URL_ || !TOKEN || !ME) { console.error('This command only works inside the office (OFFICE_* variables missing).'); process.exit(2); }

const argv = process.argv.slice(2);
const flags = {};
const pos = [];
const BOOL = new Set(['full-kit', 'all', 'by-folder', 'observe', 'catch-up', 'no-catch-up', 'on', 'off']);
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--') && BOOL.has(argv[i].slice(2))) flags[argv[i].slice(2)] = '1';
  else if (argv[i].startsWith('--')) { flags[argv[i].slice(2)] = argv[i + 1]; i++; } else pos.push(argv[i]);
}
if (pos[0] === 'request-action') pos.unshift('propose');   // the rules write it without "propose": both forms work
async function call(path, body) {
  const r = await fetch(URL_ + path + (body ? '' : `${path.includes('?') ? '&' : '?'}from=${encodeURIComponent(ME)}`), {
    method: body ? 'POST' : 'GET',
    headers: { 'content-type': 'application/json', 'x-office-token': TOKEN, 'x-office': process.env.OFFICE_ID || '' },
    body: body ? JSON.stringify({ from: ME, hops: HOPS, ...body }) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { console.error(`Error: ${j.error || r.status}`); process.exit(1); }
  return j;
}
(async () => {
  const [cmd, sub] = pos;
  if (cmd === 'msg') {
    const [, to, ...rest] = pos;
    const text = rest.join(' ').trim();
    if (!to || !text) { console.error('Usage: msg <Name|Name@office|user> "text" [--task N]'); process.exit(2); }
    const j = await call('/api/h/msg', { to, text, task_id: flags.task ? Number(flags.task) : null });
    console.log(`Message sent to ${to}.${j.note ? ' ' + j.note : ''}`);
  } else if (cmd === 'team') {
    (await call('/api/h/team')).forEach((e) => console.log(`${e.name} · ${e.role} · ${e.status}`));
  } else if (cmd === 'task' && sub === 'list') {
    const t = await call('/api/h/tasks');
    if (!t.length) console.log('(no open tasks)');
    t.forEach((x) => { let w = []; try { w = JSON.parse(x.links || '[]').filter((l) => l.kind === 'depends' && !l.sug).map((l) => '#' + l.to); } catch {} console.log(`#${x.id} [${x.status}] ${x.title}${x.assignee ? ` (${x.assignee})` : ''}${w.length ? ` · waits for ${w.join(', ')}` : ''}`); });
  } else if (cmd === 'task' && sub === 'add') {
    const title = pos[2];
    if (!title) { console.error('Usage: task add "title" [--assignee Name] [--desc "..."] [--after N,M (it waits for those tasks)] [--blocks N] [--related N]'); process.exit(2); }
    const t = await call('/api/h/task', { action: 'add', title, assignee: flags.assignee || '', description: flags.desc || '', files: flags.files, after: flags.after, blocks: flags.blocks, related: flags.related });
    console.log(`Task #${t.id} created.${t.note ? ' ' + t.note : ''}`);
  } else if (cmd === 'task' && sub === 'link') {   // task link A depends|blocks|related B [--suggest "why"]: depends = A waits for B; blocks = A holds B up
    const a = Number(pos[2]), kind = pos[3], to = Number(pos[4]);
    if (!a || !to || !['depends', 'blocks', 'related'].includes(kind)) { console.error('Usage: task link A depends|blocks|related B [--suggest "why"]  (depends: A waits for B; blocks: A holds B up; --suggest only proposes it: the owner confirms on the wall)'); process.exit(2); }
    await call('/api/h/task', { action: 'link', id: a, to, kind, suggest: flags.suggest !== undefined, why: flags.suggest === '1' ? '' : flags.suggest });
    console.log(flags.suggest !== undefined ? `Suggested: #${a} ${kind} #${to}.` : `Linked: #${a} ${kind} #${to}.`);
  } else if (cmd === 'task' && sub === 'update') {
    const id = Number(pos[2]);
    if (!id) { console.error('Usage: task update ID [--status todo|doing|review|done|blocked] [--note "..."] [--assignee Name]'); process.exit(2); }
    await call('/api/h/task', { action: 'update', id, status: flags.status, note: flags.note, assignee: flags.assignee, files: flags.files, protocol: flags.protocol, criteria: flags.criteria, point: flags.point ? Number(flags.point) : undefined, result: flags.result });
    console.log(`Task #${id} updated.`);
  } else if (cmd === 'point') {   // mark a point of a step's protocol: point PROJECT STEP N ok|fail "short result" [--office OFFICEID]
    const pid = Number(pos[1]), id = Number(pos[2]), n = Number(pos[3]), result = (pos[4] || 'ok').toLowerCase(), note = pos.slice(5).join(' ').trim();
    if (!pid || !id || !n || !['ok', 'fail', 'skip'].includes(result)) { console.error('Usage: point PROJECT_ID STEP_ID N ok|fail "short result" [--office OFFICEID]'); process.exit(2); }
    if (flags.office) await call('/api/h/project', { action: 'update', office: flags.office, id, point: n, result, note });
    else await call('/api/h/task', { action: 'update', id, point: n, result, note });
    console.log(`Point ${n} marked ${result}.`);
  } else if (cmd === 'project' && sub === 'note') {
    const pid = Number(pos[2]), text = pos.slice(3).join(' ').trim();
    if (!pid || !text) { console.error('Usage: project note PROJECT_ID "what you noticed" [--step STEP_ID] [--point N] [--office OFFICEID]  (for a project of the general management add --office)'); process.exit(2); }
    await call('/api/h/project', { action: 'note', id: pid, text, task: flags.step ? Number(flags.step) : undefined, point: flags.point ? Number(flags.point) : undefined, office: flags.office });
    console.log('Note saved in the project.');
  } else if (cmd === 'project' && sub === 'notes') {
    const pid = Number(pos[2]); if (!pid) { console.error('Usage: project notes PROJECT_ID [--office OFFICEID]'); process.exit(2); }
    const l = await call('/api/h/project', { action: 'notes', id: pid, office: flags.office });
    if (!l.length) console.log('(no notes)');
    l.forEach((n) => console.log(`${n.task_id ? `[step ${n.task_id}${n.point ? ` point ${n.point}` : ''}] ` : ''}${n.text} (${n.author}, ${String(n.ts).slice(0, 16).replace('T', ' ')})`));
  } else if (cmd === 'project' && sub === 'show') {   // Directors: read a project, or one step in full
    const pid = Number(pos[2]); if (!pid) { console.error('Usage: project show PROJECT_ID [--step STEP_ID] [--office OFFICEID]'); process.exit(2); }
    const j = await call('/api/h/project', { action: 'show', id: pid, task: flags.step ? Number(flags.step) : undefined, office: flags.office });
    console.log(`Project #${j.project.id} “${j.project.name}” [${j.project.status}]${j.project.folder ? ` · folder: ${j.project.folder}` : ''}`);
    if (j.project.goal) console.log(`Goal: ${j.project.goal}`);
    if (j.project.rules) console.log(`Rules: ${j.project.rules}`);
    for (const t of j.tasks) {
      console.log(`\nStep ${t.step} · #${t.id} · ${t.title} · ${t.assignee || '(no agent' + (t.needs ? ': ' + t.needs : '') + ')'} · ${t.status}${t.testing ? ' (test)' : ''} · points marked ${t.points_marked}/${t.points_total}${t.files.length ? ' · files: ' + t.files.join(', ') : ''}`);
      if (t.protocol) {
        if (t.description) console.log(`What to do: ${t.description}`);
        if (t.deliver) console.log(`Hands over: ${t.deliver}`);
        if (t.criteria) console.log(`Done when: ${t.criteria}`);
        t.protocol.forEach((p2) => console.log(`  ${p2.n}. [${p2.mark || ' '}] ${p2.text}${p2.note ? '  → ' + p2.note : ''}`));
        if (t.notes.length) console.log('Notes of the step:\n' + t.notes.map((x) => '  ' + x).join('\n'));
      }
    }
    if (j.notes.length) console.log('\nProject notes:\n' + j.notes.map((n) => `  ${n.step ? `[step ${n.step}${n.point ? ' point ' + n.point : ''}] ` : ''}${n.text} (${n.author})`).join('\n'));
  } else if (cmd === 'project' && sub === 'runs') {
    const pid = Number(pos[2]), id = Number(pos[3]); if (!pid || !id) { console.error('Usage: project runs PROJECT_ID STEP_ID [--office OFFICEID]'); process.exit(2); }
    const j = await call('/api/h/project', { action: 'runs', id: pid, task: id, office: flags.office });
    console.log(`Runs of ${j.agent} for step #${id}:`);
    if (!j.runs.length) console.log('(none yet)');
    j.runs.forEach((r) => console.log(`#${r.n} ${r.start.slice(0, 19).replace('T', ' ')} → ${r.end.slice(11, 19)} · ${r.events} events · ${r.done || 'not finished'} · tools: ${Object.entries(r.tools).map(([k, v]) => `${k} ${v}`).join(', ') || '-'}${r.errors.length ? ' · ERRORS: ' + r.errors.join(' | ') : ''}`));
  } else if (cmd === 'project' && sub === 'run') {
    const pid = Number(pos[2]), id = Number(pos[3]); if (!pid || !id) { console.error('Usage: project run PROJECT_ID STEP_ID [N] [--type tool|text|error|all] [--q word] [--limit L] [--from K] [--office OFFICEID]'); process.exit(2); }
    const j = await call('/api/h/project', { action: 'run', id: pid, task: id, run: pos[4] ? Number(pos[4]) : undefined, type: flags.type, q: flags.q, limit: flags.limit, offset: flags.from, office: flags.office });
    console.log(`Run ${j.run} of ${j.of} · ${j.agent} (${j.events.length} events shown; --from K to go on)`);
    j.events.forEach((e) => console.log(`[${e.at}] ${e.type}: ${e.text}`));
  } else if (cmd === 'project' && sub === 'team') {
    const j = await call('/api/h/project', { action: 'team' });
    console.log('Agents that can be put in charge of a step (use the first column as --assignee):');
    j.team.forEach((e) => console.log(`${e.ref} · ${e.role}${e.admin ? ' (Director)' : ''} · office ${e.office_name} · skills: ${e.skills.join(',') || '-'} · connections: ${e.connections.join(',') || '-'}`));
    console.log(`\nConnections available on this computer (for a new hire: --connections "Chrome,…" or --full-kit): ${j.connections.join(', ') || '-'}`);
    console.log(`Skills found on this computer (for a new hire: --skills "id1,id2"): ${j.skills.join(', ') || '-'}`);
  } else if (cmd === 'project' && sub === 'update') {
    const pid = Number(pos[2]), id = Number(pos[3]);
    if (!pid || !id || !flags.office) { console.error('Usage: project update PROJECT_ID STEP_ID --office OFFICEID [--status review|blocked|doing] [--note "..."] [--files "full paths"] [--point N --result ok|fail]'); process.exit(2); }
    await call('/api/h/project', { action: 'update', office: flags.office, id, status: flags.status, note: flags.note, files: flags.files, point: flags.point ? Number(flags.point) : undefined, result: flags.result });
    console.log(`Step #${id} of project #${pid} updated.`);
  } else if (cmd === 'project' && sub === 'list') {
    const l = await call('/api/h/project', { action: 'list' });
    if (!l.length) console.log('(no projects)');
    l.forEach((x) => console.log(`#${x.id} [${x.status}] ${x.name}${x.goal ? ` — ${x.goal.slice(0, 100)}` : ''}`));
  } else if (cmd === 'project' && sub === 'add') {
    const name = pos[2];
    if (!name) { console.error('Usage: project add "name" [--goal "..."] [--rules "how to work together and hand over"] [--folder "path"]'); process.exit(2); }
    const j = await call('/api/h/project', { action: 'add', name, goal: flags.goal || '', rules: flags.rules || '', folder: flags.folder || '' });
    console.log(`Project #${j.id} created (draft). ${j.note || ''}`);
  } else if (cmd === 'project' && sub === 'step') {
    const id = Number(pos[2]), title = pos[3];
    if (!id || !title) { console.error('Usage: project step ID "title" [--assignee Name] [--desc "what to do"] [--deliver "what to hand over"] [--protocol "point 1 | point 2 | …"] [--criteria "done when …"] [--needs "role, skills, connections of the agent still to hire"] [--step N] (same --step = in parallel)'); process.exit(2); }
    const t = await call('/api/h/project', { action: 'step', id, title, assignee: flags.assignee || '', description: flags.desc || '', deliver: flags.deliver || '', protocol: flags.protocol || '', criteria: flags.criteria || '', needs: flags.needs || '', step: flags.step ? Number(flags.step) : undefined });
    console.log(`Step #${t.id} added to project #${id} (step ${t.step}).${t.note ? ' ' + t.note : ''}`);
  } else if (cmd === 'note' && sub === 'add') {
    const text = pos.slice(2).join(' ').trim();
    if (!text) { console.error('Usage: note add "text"'); process.exit(2); }
    await call('/api/h/note', { text });
    console.log('Note saved.');
  } else if (cmd === 'vault-request' || cmd === 'credential') {   // ask the owner for a credential: it is filled in the Vault, never pasted in the chat
    const name = pos[1], why = pos.slice(2).join(' ').trim() || flags.why || '';
    if (!name) { console.error('Usage: vault-request NAME "what it is for"   (e.g. vault-request STRIPE_KEY "payments of the CRM")'); process.exit(2); }
    const j = await call('/api/h/vault-request', { name, description: why });
    console.log(j.note || 'Request sent.');
  } else if (cmd === 'room') {
    if (sub === 'open') {
      const goal = pos.slice(2).join(' ').trim();
      if (!goal || !flags.members) { console.error('Usage: room open "goal" --members "Name,Name@office" [--name "..."] [--messages N]'); process.exit(2); }
      const j = await call('/api/h/room', { action: 'open', goal, members: flags.members, name: flags.name, max: flags.messages });
      console.log(`Temporary office ${j.id} “${j.name}” opened (${j.left} messages). Write to them now, the goal reaches them with your first message:\n${j.members.map((q) => `msg "${q}" "..."`).join('\n')}`);
    } else if (sub === 'list') {
      const l = await call('/api/h/room', { action: 'list' });
      if (!l.length) console.log('(no open temporary offices)');
      l.forEach((r) => console.log(`${r.id} [${r.status}] ${r.name}${r.mine ? ' (opened by you)' : ''} · ${r.left} messages left · ${r.members.join(', ')}`));
    } else if (sub === 'close' && pos[2]) {
      await call('/api/h/room', { action: 'close', id: pos[2] });
      console.log('Temporary office closed.');
    } else { console.error('Usage: room open "goal" --members "Name,Name@office" | room list | room close ID'); process.exit(2); }
  } else if (cmd === 'inbox') {
    const q = await call('/api/h/inbox');
    if (!q.length) console.log('(no queued messages)');
    q.forEach((m) => console.log(`--- from ${m.from}${m.task ? ` · task #${m.task}` : ''} (${m.ts.slice(11, 16)}) ---\n${m.text}\n`));
  } else if (cmd === 'rules') {
    console.log((await call('/api/h/rules')).rules);
  } else if (cmd === 'open-office' || cmd === 'close-office') {
    if (!sub) { console.error(`Usage: ${cmd} "Office name"`); process.exit(2); }
    const j = await call('/api/h/power', { office: sub, open: cmd === 'open-office' });
    console.log(`Office “${j.office}” ${j.open ? 'opened' : 'closed'}.`);
  } else if (cmd === 'sessions') {
    const qs = new URLSearchParams();
    for (const k of ['q', 'cwd', 'limit']) if (flags[k]) qs.set(k, flags[k]);
    if (flags.all) qs.set('all', '1');
    if (flags['by-folder']) qs.set('by', 'folder');
    const list = await call(`/api/h/sessions?${qs}`);
    const d = (ms) => new Date(ms).toISOString().slice(0, 10);
    if (flags['by-folder']) list.forEach((g) => console.log(`${g.cwd} | ${g.sessions} session(s) | ${g.mb.toFixed(1)} MB | last ${d(g.last)} | e.g.: ${g.titles.join(' / ')}`));
    else list.forEach((x) => console.log(`${x.id} | ${d(x.ts)} | ${x.mb} MB | ${x.cwd}${x.in_use ? ' | IN USE RIGHT NOW' : ''}${x.owner ? ` | already belongs to ${x.owner}` : ''}\n   ${x.title}${x.last && x.last !== x.title ? `\n   last: ${x.last}` : ''}`));
    if (!list.length) console.log('(no sessions)');
  } else if (cmd === 'session-text') {
    const qs = new URLSearchParams({ id: sub || '' });
    for (const k of ['mode', 'limit', 'last', 'q', 'max']) if (flags[k] !== undefined) qs.set(k, flags[k]);
    if (flags.from !== undefined) qs.set('offset', flags.from);   // “from” is already used to identify the employee
    const r = await call(`/api/h/session-text?${qs}`);
    console.log(`# session ${r.id} · folder ${r.folder} · ${r.shown} items${r.total !== null && r.total !== undefined ? ` of ${r.total}` : ''}`);
    r.items.forEach((x) => console.log(`\n[${x.role} #${x.n} ${String(x.ts).slice(0, 16)}]\n${x.text}`));
    if (r.offset !== null && r.shown && r.total === null) console.log(`\n(to continue: --from ${r.offset + r.shown})`);
  } else if (cmd === 'session') {
    const r = await call(`/api/h/session?id=${encodeURIComponent(sub || '')}`);
    console.log(`${r.id}\nfolder: ${r.cwd}\nsize: ${(r.size_kb / 1024).toFixed(1)} MB · last modified ${new Date(r.mtime).toISOString().slice(0, 16)}${r.in_use ? ' · IN USE RIGHT NOW' : ''}\n\nFIRST REQUESTS:`);
    r.first.forEach((m) => console.log(`- ${m.text}`));
    console.log('\nLAST REQUESTS:'); r.last.forEach((m) => console.log(`- ${m.text}`));
  } else if (cmd === 'offices') {
    (await call('/api/h/offices')).forEach((o) => {
      console.log(`## ${o.name} (address: Name@${o.id})${o.me ? ' ← your office' : ''}${o.company ? ' [general management]' : ''}${o.dept ? ` · department: ${o.dept}${o.dept_director ? ` (department director: ${o.dept_director})` : ''}` : ''} · ${o.open ? 'open' : 'closed'} · ${o.working} working · ${o.open_tasks} open tasks · outside mail: ${o.inbound_mail}`);
      if (!o.company) console.log(`   ${o.title || 'Manager'}: ${o.manager_off ? 'OFF' : 'on'} · operatives: ${o.operatives}`);
      (o.warnings || []).forEach((w) => console.log(`   ⚠ ${w}`));
      o.employees.forEach((e) => console.log(`   ${e.name}${e.director ? ' (director)' : ''} · ${e.role}${e.active ? '' : ' (disabled)'}`));
    });
  } else if (cmd === 'manager') {   // manager off|on "Office" --why "reason": a proposal the owner approves with one click
    const on = sub === 'on', office = pos.slice(2).join(' ').trim();
    if (!['on', 'off'].includes(sub) || !office) { console.error('Usage: manager off|on "Office name" --why "reason"'); process.exit(2); }
    const j = await call('/api/h/propose', { kind: 'plan', name: 'plan', steps: [{ type: on ? 'manager_on' : 'manager_off', office, why: flags.why || '' }], why: flags.why || '' });
    console.log(`Plan #${j.id} proposed. ${j.note}`);
  } else if (cmd === 'set-manager') {   // set-manager "Office" "Employee" --why "reason": names who leads the office (a proposal the owner approves)
    const office = pos[1], emp = pos[2];
    if (!office || !emp) { console.error('Usage: set-manager "Office name" "Employee" --why "reason"'); process.exit(2); }
    const j = await call('/api/h/propose', { kind: 'plan', name: 'plan', steps: [{ type: 'set_manager', office, employee: emp, why: flags.why || '' }], why: flags.why || '' });
    console.log(`Plan #${j.id} proposed. ${j.note}`);
  } else if (cmd === 'toolbook') {   // the company register of the tools tried, and the report of a search asked by the owner
    const sub = pos[1] || 'list', id = pos[2];
    if (!['list', 'found', 'advise', 'done'].includes(sub) || (sub !== 'list' && !id) || (sub === 'found' && !flags.name) || (sub === 'advise' && (!flags.item || !flags.verdict))) { console.error('Usage: toolbook list [--q word] | toolbook found ID --name "Name" --url "https://…" --kind skill|mcp|app --what "..." --cost "..." --risk "..." --why "..." | toolbook advise ID --item "id" --verdict keep|add|remove --why "..." | toolbook done ID --summary "..."'); process.exit(2); }
    const { name, url, kind, what, cost, risk, why, summary, q, item, verdict } = flags;
    const j = await call('/api/h/toolbook', { action: sub, id, name, url, kind, what, cost, risk, why, summary, q, item, verdict });
    console.log(j.text || '(empty register)');
  } else if (cmd === 'app') {   // apps: the values of an action are read here, by themselves, because their names are chosen by each app
    const fs = require('fs'), path = require('path'), rest = argv.slice(1), name = rest[0] || 'list', stop = (x) => { console.error(x); process.exit(2); };
    const readF = (f, k) => { try { return fs.readFileSync(path.resolve(String(f)), 'utf8'); } catch { return stop(`--${k}: cannot read the file ${f}`); } };
    const save = (id, files) => { if (!/^[a-z][a-z0-9-]{1,39}$/.test(id || '')) stop('The name of an app has small letters, numbers and -   (e.g. app new follow-ups)'); const d = path.resolve('apps', id); if (fs.existsSync(d) && fs.readdirSync(d).length) stop(`${d} already exists: work on that one, or move it first.`); fs.mkdirSync(d, { recursive: true }); for (const [f, x] of Object.entries(files)) fs.writeFileSync(path.join(d, path.basename(f)), x); console.log(`${d}\n${Object.keys(files).join(', ')}`); };
    const parse = (l) => { const d = {}, o = {}; for (let i = 0; i < l.length; i++) {
      if (!l[i].startsWith('--')) stop(`"${l[i]}" not understood: values are written --name "value"`);
      const u = l[i].indexOf('='), k = l[i].slice(2, u < 0 ? undefined : u); if (['as-owner', 'reset'].includes(k)) { o[k] = true; continue; }
      const v = u > 0 ? l[i].slice(u + 1) : l[i + 1] === undefined || l[i + 1].startsWith('--') ? true : l[++i];
      if (k === 'web-file' || k === 'why') o[k] = v; if (k === 'web-file') continue;
      if (k.endsWith('-file')) d[k.slice(0, -5)] = readF(v, k); else d[k] = v;
    } return { d, o }; };
    if (name === 'list' || name === 'guide') console.log((await call('/api/h/app', { cmd: name })).text);
    else if (name === 'new') { if (!rest[1]) stop('Usage: app new NAME'); save(rest[1], (await call('/api/h/app', { cmd: 'new' })).files); }
    else if (name === 'copy') { if (!rest[1]) stop('Usage: app copy NAME'); save(rest[1], (await call('/api/h/app', { cmd: 'copy', app: rest[1] })).files); }
    else if (name === 'submit') { if (!rest[1]) stop('Usage: app submit FOLDER --why "what it is for"'); const { o } = parse(rest.slice(2)); if (!o.why || o.why === true) stop('Add --why "what it is for": the owner reads it.'); console.log((await call('/api/h/app', { cmd: 'submit', dir: path.resolve(rest[1]), why: o.why })).text); }
    else if (name === 'try') {
      if (!rest[1]) stop('Usage: app try FOLDER [action --data "value" … | page] [--as-owner] [--web-file answers.json] [--reset]');
      const has = rest[2] && !rest[2].startsWith('--'), { d, o } = parse(rest.slice(has ? 3 : 2)); let web; if (o['web-file']) { try { web = JSON.parse(readF(o['web-file'], 'web-file')); } catch { stop('--web-file: the file is not valid JSON'); } }
      const j = await call('/api/h/app', { cmd: 'try', dir: path.resolve(rest[1]), action: has ? rest[2] : '', data: d, owner: o['as-owner'], reset: o.reset, web });
      console.log(j.try ? `${URL_}/api/apps-try/${j.try}   (trial data; open it in the browser)` : j.text);
    } else console.log((await call('/api/h/app', { cmd: 'run', app: name, action: rest[1] || '', data: rest[1] ? parse(rest.slice(2)).d : undefined })).text);
  } else if (cmd === 'tools') {
    const j = await call('/api/h/tools');
    console.log(`Tools: ${(j.tools || []).join(', ') || '(no list yet)'}`);
    if ((j.mcp || []).length) console.log(`Connections: ${j.mcp.join(', ')}`);
  } else if (cmd === 'config') {
    const list = await call(`/api/h/config${sub ? `?name=${encodeURIComponent(sub)}` : ''}`);
    list.forEach((e) => console.log(`## ${e.name} · ${e.role}${e.active ? '' : ' (disabled)'}${e.admin ? ' (director)' : ''}\nmodel: ${e.model} · permissions: ${e.permission_mode}\nfolder: ${e.cwd}\nallowed tools: ${e.allowed_tools || '(none)'}\nforbidden tools: ${e.disallowed_tools || '(none)'}\ninstructions: ${e.prompt}\n`));
  } else if (cmd === 'skill') {   // Directors: which skills exist here and on GitHub
    const arg = pos.slice(2).join(' ');
    if (!['list', 'search', 'repo', 'show'].includes(sub) || (sub !== 'list' && !arg)) { console.error('Usage: skill list [--q word] | skill search "words" | skill repo owner/repo | skill show owner/repo[/folder]'); process.exit(2); }
    const j = await call('/api/h/skills', { action: sub, q: sub === 'list' ? flags.q : arg, ref: arg });
    if (sub === 'list') console.log(j.skills.map((k) => `${k.id} · ${k.description}`).join('\n') || 'No skill found.');
    else if (sub === 'search') console.log(j.items.map((r) => `${r.repo} · ${r.stars} stars · updated ${r.pushed} · ${r.license || 'no license'}${r.archived ? ' · ARCHIVED' : ''} · ${r.description}`).join('\n') || 'Nothing found.');
    else if (sub === 'repo') console.log(`${j.repo} · ${j.stars} stars · ${j.license || 'no license'}\n` + (j.skills.map((k) => `github:${j.repo}${k.dir ? '/' + k.dir : ''}`).join('\n') || 'No SKILL.md in this repository.'));
    else console.log(j.text + (j.cut ? '\n[cut]' : ''));
  } else if (cmd === 'propose') {
    const kind = sub, name = pos[2];
    if (kind === 'request-action') {
      const action = pos[2];
      const params = {};
      if (action === 'issue-license') {
        Object.assign(params, { id: flags.id, customer: flags.customer, package: flags.package, observe: !!flags.observe });
        if (flags.days !== undefined) params.days = Number(flags.days);
        if (flags.features) params.features = String(flags.features).split(',').map((x) => x.trim()).filter(Boolean);
        if (flags.set) { params.set = {}; String(flags.set).split(',').forEach((kv) => { const [k, v] = kv.split('='); if (k) params.set[k.trim()] = String(v).trim() === 'null' ? null : Number(v); }); }
        if (flags.codebase) params.codebase = flags.codebase;
      }
      const j = await call('/api/h/propose', { kind: 'request-action', action, params, why: flags.why || '' });
      console.log(`Request #${j.id} created. The owner enters the passphrase and approves: the result reaches you as a message. Never ask for the passphrase in the chat.`);
      return;
    }
    if (kind === 'delete-files') {
      const paths = pos.slice(2);
      if (!paths.length) { console.error('Usage: propose delete-files "path1" "path2" --why "reason"'); process.exit(2); }
      const j = await call('/api/h/propose', { kind, paths, why: flags.why || '' });
      console.log(`Request #${j.id} created. ${j.note}`);
      return;
    }
    if (kind === 'save-skill') {
      if (!flags.dir) { console.error('Usage: propose save-skill --dir "skill folder (with SKILL.md)" --slug name --competence "what it covers" --test "what you tried" --why "reason"'); process.exit(2); }
      const j = await call('/api/h/propose', { kind, dir: flags.dir, slug: flags.slug, competence: flags.competence, test: flags.test, why: flags.why || '' });
      console.log(`Skill proposal #${j.id} created. ${j.note}`);
      return;
    }
    if (kind === 'plan') {
      if (!flags.file) { console.error('Usage: propose plan --file path.json --why "reason"'); process.exit(2); }
      let plan; try { plan = JSON.parse(require('fs').readFileSync(flags.file, 'utf8')); } catch (e) { console.error(`File unreadable or invalid JSON: ${e.message}`); process.exit(2); }
      const j = await call('/api/h/propose', { kind: 'plan', name: 'plan', steps: plan.steps, why: flags.why || '' });
      console.log(`Plan #${j.id} proposed. ${j.note}`);
      return;
    }
    if (!['hire', 'update', 'deactivate', 'activate', 'office', 'delete-office', 'rename-office', 'office-settings'].includes(kind) || !name) { console.error('Usage: propose hire|update|deactivate|activate|office|delete-office|rename-office|office-settings Name [--options] --why "reason"'); process.exit(2); }
    const j = await call('/api/h/propose', { ...flags, kind, name });
    console.log(`Proposal #${j.id} created. ${j.note}`);
  } else if (cmd === 'schedule') {
    // when: --daily HH:MM | --weekly mon,wed --at HH:MM | --every 90m|2h | --once "YYYY-MM-DD HH:MM"
    const DAY = { sun: 0, dom: 0, mon: 1, lun: 1, tue: 2, mar: 2, wed: 3, mer: 3, thu: 4, gio: 4, fri: 5, ven: 5, sat: 6, sab: 6 };
    const when = () => {
      const o = {};
      if (flags.daily) Object.assign(o, { kind: 'daily', at: flags.daily });
      if (flags.weekly) {
        const days = String(flags.weekly).toLowerCase().split(',').map((x) => x.trim()).filter(Boolean).map((x) => (/^\d$/.test(x) ? Number(x) : DAY[x.slice(0, 3)]));
        if (days.some((d) => d === undefined || d > 6)) { console.error('Days: mon,tue,wed,thu,fri,sat,sun (or 0-6, 0 = Sunday)'); process.exit(2); }
        Object.assign(o, { kind: 'weekly', days: days.join(','), at: flags.at || '09:00' });
      } else if (flags.at) o.at = flags.at;
      if (flags.every) {
        const mm = String(flags.every).trim().match(/^(\d+(?:\.\d+)?)\s*(m|min|h|d)?$/i);
        if (!mm) { console.error('--every: e.g. 30m, 2h, 1d'); process.exit(2); }
        const u = (mm[2] || 'm').toLowerCase();
        Object.assign(o, { kind: 'interval', every_min: Math.round(Number(mm[1]) * (u === 'h' ? 60 : u === 'd' ? 1440 : 1)) });
      }
      if (flags.once) {
        const t = new Date(String(flags.once).trim().replace(' ', 'T'));
        if (!Number.isFinite(t.getTime())) { console.error('--once: "YYYY-MM-DD HH:MM" (local time)'); process.exit(2); }
        Object.assign(o, { kind: 'once', run_at: t.toISOString() });
      }
      if (o.at && !/^\d{1,2}:\d{2}$/.test(o.at)) { console.error('Time: HH:MM (e.g. 09:30)'); process.exit(2); }
      if (flags['catch-up']) o.catch_up = 1;
      if (flags['no-catch-up']) o.catch_up = 0;
      return o;
    };
    const DN = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const desc = (x) => x.kind === 'daily' ? `every day at ${x.at}` : x.kind === 'weekly' ? `${String(x.days).split(',').map((d) => DN[d]).join(',')} at ${x.at}` : x.kind === 'interval' ? `every ${x.every_min % 60 ? `${x.every_min} min` : `${x.every_min / 60} h`}` : `once, ${new Date(x.run_at).toLocaleString()}`;
    const show = (x) => `#${x.id} ${x.title}${x.employee && x.employee !== ME ? ` (for ${x.employee})` : ''} · ${desc(x)}${x.enabled ? '' : ' · OFF'}${x.enabled && x.next_run ? ` · next ${new Date(x.next_run).toLocaleString()}` : ''}${x.runs ? ` · ${x.runs} runs` : ''}${x.catch_up ? ' · catch-up' : ''} · by ${x.created_by === 'utente' ? 'owner' : x.created_by}`;
    if (!sub || sub === 'list') {
      const list = await call(`/api/h/schedule${flags.all ? '?all=1' : ''}`);
      if (!list.length) console.log('(no scheduled tasks)');
      list.forEach((x) => console.log(`${show(x)}\n   ${String(x.text).replace(/\n/g, '\n   ')}`));
    } else if (sub === 'add') {
      const title = pos[2], w = when();
      if (!title || !flags.text || !w.kind) { console.error('Usage: schedule add "title" --text "what to do" --daily 09:00 | --weekly mon,wed,fri --at 09:00 | --every 2h | --once "2026-12-01 15:00" [--catch-up] [--for Name]'); process.exit(2); }
      const j = await call('/api/h/schedule', { action: 'add', title, text: flags.text, for: flags.for, ...w });
      console.log(`Scheduled: ${show(j)}`);
    } else if (sub === 'update') {
      const id = Number(pos[2]);
      if (!id) { console.error('Usage: schedule update ID [--title "..."] [--text "..."] [--daily|--weekly|--every|--once ...] [--off|--on] [--catch-up|--no-catch-up]'); process.exit(2); }
      const patch = { action: 'update', id, ...when() };
      if (flags.title) patch.title = flags.title;
      if (flags.text) patch.text = flags.text;
      if (flags.off) patch.enabled = 0;
      if (flags.on) patch.enabled = 1;
      console.log(`Updated: ${show(await call('/api/h/schedule', patch))}`);
    } else if (sub === 'remove' || sub === 'delete') {
      const id = Number(pos[2]);
      if (!id) { console.error('Usage: schedule remove ID'); process.exit(2); }
      await call('/api/h/schedule', { action: 'remove', id });
      console.log(`Scheduled task #${id} removed.`);
    } else if (sub === 'run') {
      const id = Number(pos[2]);
      if (!id) { console.error('Usage: schedule run ID'); process.exit(2); }
      const j = await call('/api/h/schedule', { action: 'run', id });
      console.log(j.started ? 'Started.' : 'Not started: the previous run has not been read yet.');
    } else { console.error('Usage: schedule list|add|update|remove|run'); process.exit(2); }
  } else if (cmd === 'note' && sub === 'show') {
    console.log((await call('/api/h/note')).notes || '(no notes)');
  } else {
    console.error('Commands: msg | manager off|on | inbox | vault-request | session-text | rules | open-office | close-office | offices | sessions | session | team | task list|add|update | note add|show | schedule list|add|update|remove|run | app list|guide|new|try|submit|copy|NAME | tools | config | skill list|search|repo|show | propose');
    process.exit(2);
  }
})();
