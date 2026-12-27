const $ = (id) => document.getElementById(id);
const tried = (f) => async () => { try { $('error').textContent = ''; await f(); } catch (e) { $('error').textContent = e.message; } };
const draw = tried(async () => {
  const { keys } = await call('show');
  $('list').replaceChildren(keys.length ? el('.glass', {}, keys.map((k) => el('.item.split', {},
    el('span', {}, el('b', {}, k.name), ' ', el('span.' + (k.holder ? 'wait' : 'ok'), {}, k.holder ? `with ${k.holder}` : 'here')),
    k.holder ? el('button', { onclick: tried(async () => { await call('back', { name: k.name }); await draw(); }) }, 'It came back') : el('button', { onclick: tried(async () => { await call('forget', { id: k.id }); await draw(); }) }, 'Take off'))))
    : el('.glass.dim', {}, 'No keys yet: the agents add them.'));
});
draw(); whenChanged(draw);
