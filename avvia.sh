#!/bin/bash
# Start Rebel Company on macOS and Linux: double-click (macOS: avvia.command) or run ./avvia.sh. Close this window to turn everything off.
# Needs Node 22.5+ and the Claude Code CLI; if something is missing it says so and opens the page to install it.
cd "$(dirname "$0")" || exit 1
OS="$(uname -s)"; PORT_="${PORT:-4377}"; URL="http://localhost:$PORT_/"

# a double-click gives a minimal PATH: add the usual places (Homebrew, nvm, Claude Code)
export PATH="$HOME/.local/bin:$HOME/.claude/local:/opt/homebrew/bin:/usr/local/bin:$PATH"
[ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh" >/dev/null 2>&1

# message with an "open the page" button (dialog if the system has one, otherwise in this window)
problem() {
  local text="$1" link="$2"
  if [ "$OS" = Darwin ]; then
    osascript -e "display dialog \"${text//$'\n'/\\n}\" buttons {\"Apri la pagina\", \"Annulla\"} default button 1 with icon caution with title \"Rebel Company\"" >/dev/null 2>&1 && open "$link"
  elif command -v zenity >/dev/null 2>&1; then
    zenity --question --title="Rebel Company" --text="$text" --ok-label="Apri la pagina" --cancel-label="Annulla" 2>/dev/null && xdg-open "$link" >/dev/null 2>&1
  elif command -v kdialog >/dev/null 2>&1; then
    kdialog --title "Rebel Company" --yesno "$text" 2>/dev/null && xdg-open "$link" >/dev/null 2>&1
  else
    printf '\n%s\n\n  %s\n\n' "$text" "$link"; read -r -p "Premi Invio per chiudere... " _
  fi
}

if ! command -v node >/dev/null 2>&1 || ! node bin/node-ok.js; then
  have="$(command -v node >/dev/null 2>&1 && node -p 'process.versions.node')"
  problem "$( [ -n "$have" ] && echo "Hai Node.js $have, troppo vecchio: serve la 22.5 o più recente." || echo "Manca Node.js, il programma che fa girare Rebel Company.")"$'\n\n'"1) Scaricalo da nodejs.org (versione LTS)"$'\n'"2) Installalo"$'\n'"3) Poi riapri Rebel Company." "https://nodejs.org/"
  exit 1
fi
if ! command -v claude >/dev/null 2>&1; then
  problem "Manca Claude Code, il programma che fa lavorare i dipendenti."$'\n\n'"1) Installalo da claude.com/claude-code"$'\n'"2) Aprilo una volta e accedi con il tuo abbonamento"$'\n'"3) Poi riapri Rebel Company." "https://claude.com/claude-code"
  exit 1
fi

# already running: just open the page
if node bin/open-when-ready.js --check "$URL"; then node bin/open-when-ready.js "$URL"; exit 0; fi

echo "Rebel Company si sta avviando... Chiudi questa finestra per spegnere tutto."
node bin/open-when-ready.js "$URL" &
# REBEL_SUPERVISED: after an update the server exits with code 75 and this loop starts it again in the same window.
# One line on purpose (bash reads a script piece by piece and an update replaces this very file while it runs).
export REBEL_SUPERVISED=1
while :; do node $(node bin/sqlite-flag.js) server.js; [ $? -eq 75 ] || break; echo "Rebel Company si riavvia..."; done; exit 0
