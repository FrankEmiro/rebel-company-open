#!/bin/bash
# Doppio clic: avvia Rebel Company e apre il browser. Chiudi questa finestra per spegnere tutto.
HERE="$(cd "$(dirname "$0")" && pwd)"

# Con il doppio clic il PATH è minimo: aggiungo le cartelle dove di solito sta Claude Code
export PATH="$HERE:$HOME/.local/bin:$HOME/.claude/local:/opt/homebrew/bin:/usr/local/bin:$PATH"

# if Claude Code is missing the app starts anyway: its first-run guide installs it and signs you in
if command -v claude >/dev/null 2>&1; then export CLAUDE_BIN="$(command -v claude)"; fi

# Dati e cartella di lavoro fuori dall'app (così si può spostare o aggiornare senza perdere nulla)
export OFFICE_DATA="${OFFICE_DATA:-$HOME/Library/Application Support/RebelCompany}"
export OFFICE_PROJECT_ROOT="${OFFICE_PROJECT_ROOT:-$HOME/Documents/Rebel Company}"
mkdir -p "$OFFICE_DATA" "$OFFICE_PROJECT_ROOT"

PORT_="${PORT:-4377}"
# apro il browser solo quando il server risponde (l'avvio può richiedere qualche secondo)
(for i in $(seq 1 90); do curl -s -o /dev/null "http://localhost:$PORT_/" && break; sleep 1; done; open "http://localhost:$PORT_") &
cd "$HERE/app" && exec "$HERE/node" --experimental-sqlite server.js
