#!/usr/bin/env node
// Prints the flag the server needs on this Node version (Node 22.5 to 22.12 need --experimental-sqlite, newer ones do not). Used by the launchers.
try { require('node:sqlite'); } catch { process.stdout.write('--experimental-sqlite'); }
