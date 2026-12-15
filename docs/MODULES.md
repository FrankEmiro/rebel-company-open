# Modules (.rebel-module)

A module is one JSON file with ready-made **content**: skills (text), employees (`.rebel-agent`) and project templates (`.rebel-project`). It never contains code that the app runs.

## For users
Sidebar → **Modules** → *Open a module file*. You see the publisher (and key fingerprint), the licensee and expiry if any, and the full content. Install saves the skills in the app's skills folder; employees and projects wait in their windows for your decision. A file that is unsigned, changed or expired is refused.

## For publishers
Folder layout:
```
my-module/
  module.json            {"id":"ristorante-base","name":"…","version":"1.0.0","description":"…"}
  skills/<slug>/SKILL.md (+ other text files)
  agents/*.rebel-agent
  projects/*.rebel-project
```
Build and sign (author key = `{ "pub": "...", "priv": "..." }`, the same Ed25519 key format the app keeps in `data/author-key.json`):
```
node bin/make-module.js my-module --key author-key.json --publisher "Name" [--licensee "Buyer"] [--expires 2027-12-31] [-o out.rebel-module]
```
For a paid module, build one file per buyer with `--licensee` (and `--expires` for subscriptions): the signature covers both, so the file cannot be edited or passed off as another's.

## Modules with code (plugins)
A module can also carry **features**: add a `plugin/` folder with `server.js`, `client.js` and/or `client.css`, and list what it provides in `module.json` (`"provides": ["my-feature"]`).
- `server.js` exports `register(api)`. `api` has `id`, `DATA`, `dataDir` (a private folder), `offices` (the live offices), `send`, `readBody`, `gemit`, `t` (translations), `log` and `route(method, sub, handler)`. Routes live under `/api/plugin/<id>/…`; the handler gets `{ req, res, url, sub, match, send, readBody }`.
- `client.js` / `client.css` are loaded into the page after the app (they can use the app's own functions); `REBEL.has('my-feature')` tells whether a feature is installed and active.
- **Trust.** Code runs on the computer with the app's own rights (no sandbox): the app installs it only if the module is signed by a *trusted publisher*: the fingerprints in `lib/trusted-publishers.json`, plus any the owner adds to `<data>/trusted-publishers.json` (a JSON list of fingerprints). Anything else is refused.
- At every start the whole signed file is verified again (signature, trusted key, expiry). An expired module stays installed but dormant: its routes answer 404 and its client is not loaded.
- Remove deletes the plugin files and its routes at once.
- Example: `module.json` + `plugin/server.js` with `exports.register = (api) => api.route('GET', '/ping', ({ res, send }) => send(res, 200, { pong: true }));`

### Extension points (for paid features)
- `api.stepType(type, { validate(st, at, { safeRel }), apply(st, ctx, i), title(steps) })`: a new kind of step inside an approval plan.
- `api.proposeKind(kind, ({ b, who, meta }) => …)`: a new kind for the command `propose <kind>` (fill `b.steps` and set `b.kind = 'plan'`, or throw).
- `office.pluginApi` (through `api.offices.get(id).pluginApi`): `one`, `all`, `run`, `addMessage`, `HELPER`, `DATA`, `meta`.
- In the page: `REBEL.on(slot, ctx => html)` adds a button or block where the app has a slot (today `skills-header`), `REBEL.bind(slot, (root, ctx) => …)` wires it, `REBEL.steps[type] = (st, p, { ic, esc, _t }) => html` draws a plan step.
- The app lists its paid features in `lib/pro-features.json`. Without the module the feature stays visible with a lock and a box that explains it (“I already have the file” opens Modules).
