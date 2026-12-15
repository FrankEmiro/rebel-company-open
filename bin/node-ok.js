#!/usr/bin/env node
// Exit code 0 if this Node is recent enough for Rebel Company (22.5 or later), 1 otherwise. Used by the launchers.
const [maj, min] = process.versions.node.split('.').map(Number);
process.exit(maj > 22 || (maj === 22 && min >= 5) ? 0 : 1);
