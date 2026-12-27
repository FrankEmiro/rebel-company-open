'use strict';
// Runs one action of one app, in its own process with Node's permissions on (see host.js): it can read only the folder of the app.
// No database, no keys, no programs, no other files here: everything is asked to the host.
const waits = new Map(); let n = 0;
const ask = (type, x) => new Promise((ok, no) => { waits.set(++n, [ok, no]); process.send({ type, id: n, ...x }); });
const sql = (how) => (text, ...values) => ask('sql', { how, text, values });
class Said extends Error {}
process.on('disconnect', () => process.exit(0));
process.on('message', async (m) => {
  if (!m.type) { const w = waits.get(m.id); if (!w) return; waits.delete(m.id); return m.error ? w[1](m.said ? new Said(m.error) : new Error(m.error)) : w[0](m.value); }
  try {
    const app = require(process.cwd() + '/app.js');
    if (m.type === 'card') {   // the functions stay here, only the description goes out
      const card = JSON.parse(JSON.stringify(app)); for (const [k, a] of Object.entries(app.actions || {})) if (card.actions[k]) card.actions[k].runs = typeof a.run === 'function';
      return process.send({ type: 'done', value: card });
    }
    const web = {
      get: async (url, o = {}) => { const r = await ask('get', { url: String(url), headers: o.headers || {} }); let j; try { j = JSON.parse(r.text); } catch {} return { ...r, json: j }; },
      send: (o) => ask('send', { o: JSON.parse(JSON.stringify(o || {})) }),
    };
    const value = await app.actions[m.name].run({ db: { all: sql('all'), get: sql('get'), run: sql('run') }, web, data: m.data, who: m.who, owner: m.owner, now: m.now, no: (t) => { throw new Said(t); } });
    process.send({ type: 'done', value: value === undefined ? 'done' : value });
  } catch (e) { process.send({ type: 'failed', text: String((e && e.message) || e), said: e instanceof Said }); }
});
