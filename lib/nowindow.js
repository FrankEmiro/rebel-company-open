'use strict';
// Windows: every program the server starts in the background (claude -p /usage every minute, claude mcp list, gh, git, taskkill...)
// would flash a console window for a moment. Node hides it only with { windowsHide: true }: this makes it the default
// for every child_process call, so no call can forget it. Required FIRST in server.js (before anything takes these functions).
// Explicit choices still win (a call that wants a visible window can pass windowsHide: false). No effect on macOS / Linux.
if (process.platform === 'win32') {
  const cp = require('child_process');
  const isOpts = (x) => x && typeof x === 'object' && !Array.isArray(x);
  const wrap = (name) => {
    const orig = cp[name];
    cp[name] = function (file, ...rest) {
      // the options object comes after the optional args array and before the optional callback
      let i = 0;
      if (Array.isArray(rest[0])) i = 1;
      if (isOpts(rest[i])) rest[i] = { windowsHide: true, ...rest[i] };
      else if (name.startsWith('exec') && typeof rest[i] === 'function') rest.splice(i, 0, { windowsHide: true });
      else if (rest[i] === undefined || rest[i] === null) { rest[i] = { windowsHide: true }; }
      return orig.call(this, file, ...rest);
    };
  };
  for (const n of ['spawn', 'spawnSync', 'execFile', 'execFileSync', 'exec', 'execSync']) wrap(n);
}
