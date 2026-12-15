#!/bin/bash
# Rebel Company.app: starts the server in the background (if it is not already running) and opens the browser.
# No Terminal window. Logs: ~/Library/Logs/RebelCompany.log. To stop: "Ferma Rebel Company".
RES="$(cd "$(dirname "$0")/../Resources" && pwd)"
PORT_="${PORT:-4377}"
URL="http://localhost:$PORT_"

# already running: just open the page
if curl -s -o /dev/null --max-time 2 "$URL/"; then open "$URL"; exit 0; fi

# double-click gives a minimal PATH: add where Claude Code usually lives, and the bundled Node (employees use it too)
export PATH="$RES:$HOME/.local/bin:$HOME/.claude/local:/opt/homebrew/bin:/usr/local/bin:$PATH"
# if Claude Code is missing the app starts anyway: its first-run guide installs it and signs you in
if command -v claude >/dev/null 2>&1; then export CLAUDE_BIN="$(command -v claude)"; fi
export OFFICE_DATA="${OFFICE_DATA:-$HOME/Library/Application Support/RebelCompany}"
export OFFICE_PROJECT_ROOT="${OFFICE_PROJECT_ROOT:-$HOME/Documents/Rebel Company}"
mkdir -p "$OFFICE_DATA" "$OFFICE_PROJECT_ROOT" "$HOME/Library/Logs"

cd "$RES/app" && nohup "$RES/node" --experimental-sqlite server.js >> "$HOME/Library/Logs/RebelCompany.log" 2>&1 &
for i in $(seq 1 90); do curl -s -o /dev/null --max-time 2 "$URL/" && break; sleep 1; done
if curl -s -o /dev/null --max-time 2 "$URL/"; then open "$URL"
else osascript -e 'display dialog "Rebel Company non si è avviata. Il registro è in Libreria > Logs > RebelCompany.log." buttons {"OK"} with icon stop with title "Rebel Company"' >/dev/null 2>&1; fi
