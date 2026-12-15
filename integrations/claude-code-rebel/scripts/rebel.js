#!/usr/bin/env node
// Rebel Company for Claude Code: READ-ONLY. It only does GET requests to the app running on this computer.
// Usage: rebel.js [summary|approvals|board|messages|status] [--hours N]
// The address is http://127.0.0.1:4377 (REBEL_URL or REBEL_PORT change it).
'use strict';
const http = require('http');
const BASE = new URL(process.env.REBEL_URL || `http://127.0.0.1:${process.env.REBEL_PORT || 4377}`);
if (!['127.0.0.1', 'localhost', '[::1]'].includes(BASE.hostname)) { console.log('rebel: only this computer is allowed (127.0.0.1).'); process.exit(0); }

const args = process.argv.slice(2);
const hi = args.indexOf('--hours');
const HOURS = hi >= 0 ? Math.max(1, Math.min(168, Number(args[hi + 1]) || 24)) : 24;
const cmd = (args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--hours') || 'summary').toLowerCase();

const get = (path) => new Promise((resolve, reject) => {
  const req = http.get({ hostname: BASE.hostname, port: BASE.port, path, headers: { Host: `${BASE.hostname}:${BASE.port}` }, timeout: 4000 }, (res) => {
    let d = ''; res.on('data', (c) => { d += c; });
    res.on('end', () => { try { resolve(JSON.parse(d)); } catch { reject(new Error('bad answer')); } });
  });
  req.on('timeout', () => req.destroy(new Error('timeout')));
  req.on('error', reject);
});
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const ago = (iso) => { const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 1 ? 'now' : m < 60 ? `${m} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
const q = encodeURIComponent;

(async () => {
  let offices;
  try { offices = await get('/api/offices'); } catch {
    console.log('Rebel Company is not running on this computer (nothing answers on ' + BASE.host + '). Start the app and try again.'); return;
  }
  offices = offices.filter((o) => o && o.id && !o.remote && o.root !== undefined);
  const states = [];
  for (const o of offices) { try { states.push({ o, s: await get('/api/state?office=' + q(o.id)) }); } catch {} }
  const approvals = [], board = [];
  for (const { o, s } of states) {
    for (const p of s.proposals || []) approvals.push({ office: o.name, p });
    for (const t of s.tasks || []) if (['review', 'blocked', 'doing', 'todo'].includes(t.status)) board.push({ office: o.name, t });
  }
  const working = offices.reduce((n, o) => n + (o.working || 0), 0);

  if (cmd === 'status') { // one short line, good for a status line
    const rev = board.filter((x) => x.t.status === 'review').length;
    console.log(`Rebel: ${approvals.length} to approve · ${rev} to review · ${working} working`); return;
  }

  const showApprovals = () => {
    console.log(`APPROVALS WAITING (${approvals.length})`);
    if (!approvals.length) console.log('  none');
    for (const { office, p } of approvals) console.log(`  #${p.id} [${office}] ${p.kind}${p.target ? ' ' + p.target : ''} — from ${p.from_name}${p.risk ? ' (risk: ' + p.risk + ')' : ''}${p.why ? ': ' + clip(p.why, 140) : ''}`);
  };
  const showBoard = () => {
    const order = ['review', 'blocked', 'doing', 'todo'], names = { review: 'TO REVIEW', blocked: 'BLOCKED', doing: 'IN PROGRESS', todo: 'TO DO' };
    console.log(`TASK BOARD (${board.length} open)`);
    for (const st of order) {
      const l = board.filter((x) => x.t.status === st); if (!l.length) continue;
      console.log(`  ${names[st]} (${l.length})`);
      for (const { office, t } of l.slice(0, 12)) console.log(`    #${t.id} [${office}] ${clip(t.title, 90)}${t.assignee ? ' — ' + t.assignee : ''}`);
      if (l.length > 12) console.log(`    … and ${l.length - 12} more`);
    }
  };
  const showMessages = async () => {
    const since = Date.now() - HOURS * 3600e3, out = [];
    for (const { o, s } of states) {
      if (!o.last_report || new Date(o.last_report).getTime() < since) continue;
      for (const e of s.employees || []) {
        let rows; try { rows = await get(`/api/messages?employee=${e.id}&office=${q(o.id)}`); } catch { continue; }
        if (!Array.isArray(rows)) continue;
        for (const m of rows) if (m.to_name === "utente" && m.from_name === e.name && !String(m.text).startsWith("[ctx:") && new Date(m.ts).getTime() >= since) out.push({ office: o.name, m });
      }
    }
    out.sort((a, b) => new Date(b.m.ts) - new Date(a.m.ts));
    console.log(`MESSAGES FROM YOUR AGENTS, last ${HOURS} h (${out.length})`);
    if (!out.length) console.log('  none');
    for (const { office, m } of out.slice(0, 10)) console.log(`  ${ago(m.ts)} [${office}] ${m.from_name}: ${clip(m.text, 220)}`);
    if (out.length > 10) console.log(`  … and ${out.length - 10} older`);
  };

  if (cmd === 'approvals') return showApprovals();
  if (cmd === 'board') return showBoard();
  if (cmd === 'messages') return showMessages();
  console.log(`REBEL COMPANY — ${offices.length} offices, ${working} employees working now (read-only view)`);
  showApprovals(); console.log(''); showBoard(); console.log(''); await showMessages();
})().catch((e) => { console.log('rebel: ' + e.message); });
