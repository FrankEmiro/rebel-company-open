// Keys: who has each key. A small complete app to copy: rename the folder, then change this file, GUIDE.md and the page.
module.exports = {
  name: 'Keys', what: 'remembers who has each key', version: 1,
  tables: [   // every entry is a step. To change the tables later add a new entry at the end: never touch the old ones
    `CREATE TABLE keys(id INTEGER PRIMARY KEY, name TEXT UNIQUE COLLATE NOCASE, holder TEXT DEFAULT '', since TEXT);
     CREATE TABLE history(id INTEGER PRIMARY KEY, key INTEGER, at TEXT, who TEXT, what TEXT);`,
  ],
  actions: {
    give: {
      what: 'writes down who you gave a key to',
      data: { name: { need: true, what: 'which key' }, to: { need: true, what: 'to whom' }, since: { type: 'date', what: 'since when, if not now' } },
      async run({ db, data, who, now, no }) {   // who = the agent at work, now = "2026-12-28 15:00"
        const k = await db.get('SELECT * FROM keys WHERE name=?', data.name);
        if (k && k.holder === data.to) return `Already written: ${k.name} is with ${k.holder}.`;
        if (k && k.holder) no(`${k.name} is with ${k.holder}: first write that it came back (back --name "${k.name}")`);   // no() stops everything and explains
        const id = k ? k.id : (await db.run('INSERT INTO keys(name) VALUES(?)', data.name)).id;
        await db.run('UPDATE keys SET holder=?, since=? WHERE id=?', data.to, data.since || now, id);
        await db.run('INSERT INTO history(key,at,who,what) VALUES(?,?,?,?)', id, now, who, `given to ${data.to}`);
        return `${data.name}: given to ${data.to}.`;
      },
    },
    back: {
      what: 'writes down that a key came back',
      data: { name: { need: true, what: 'which key' } },
      async run({ db, data, who, now, no }) {
        const k = await db.get('SELECT * FROM keys WHERE name=?', data.name);
        if (!k) no(`there is no key "${data.name}". Keys: ${(await db.all('SELECT name FROM keys ORDER BY name')).map((x) => x.name).join(', ') || 'none yet'}`);
        if (!k.holder) return `${k.name} was already back.`;
        await db.run("UPDATE keys SET holder='', since=NULL WHERE id=?", k.id);
        await db.run('INSERT INTO history(key,at,who,what) VALUES(?,?,?,?)', k.id, now, who, `came back from ${k.holder}`);
        return `${k.name}: back.`;
      },
    },
    show: {
      what: 'all the keys and who has them',
      async run({ db }) {   // for a page answer { …, text }: the agent reads only text
        const keys = await db.all('SELECT * FROM keys ORDER BY holder=\'\', name');
        return { keys, text: keys.map((k) => `${k.name}: ${k.holder ? `${k.holder}, since ${k.since}` : 'here'}`).join('\n') || 'No keys yet.' };
      },
    },
    forget: {   // owner: true = only from the page
      what: 'takes a key off the list', owner: true,
      data: { id: { type: 'number', need: true, what: 'number of the key' } },
      async run({ db, data }) { await db.run('DELETE FROM keys WHERE id=?', data.id); return 'Off the list.'; },
    },
  },
};
