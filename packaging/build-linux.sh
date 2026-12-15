#!/bin/bash
# Builds the Linux package: a tar.gz with Node included and "Avvia Rebel Company.sh" (run it; Ctrl+C or close the window to stop).
# Usage: packaging/build-linux.sh [x64|arm64]   Needs the network to download Node. Not signed.
set -euo pipefail
ARCH="${1:-x64}"; NODE_V="v22.5.1"
case "$ARCH" in x64|arm64) ;; *) echo "arch: x64 or arm64"; exit 1;; esac
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; OUT="$ROOT/dist"; STAGE="$OUT/stage-linux-$ARCH"; D="$STAGE/RebelCompany"
VER="$(node -p "require('$ROOT/package.json').version")"
rm -rf "$STAGE"; mkdir -p "$D/app" "$OUT"
cd "$ROOT" && cp -R server.js package.json public i18n lib bin LICENSE NOTICE.md "$D/app/"
curl -fsSL "https://nodejs.org/dist/$NODE_V/node-$NODE_V-linux-$ARCH.tar.xz" | tar -xJ -C "$STAGE" "node-$NODE_V-linux-$ARCH/bin/node"
mv "$STAGE/node-$NODE_V-linux-$ARCH/bin/node" "$D/node"; rm -rf "$STAGE/node-$NODE_V-linux-$ARCH"
cat > "$D/Avvia Rebel Company.sh" <<'L'
#!/bin/bash
# Starts Rebel Company with the Node included. Needs Claude Code installed and signed in (claude.com/claude-code).
cd "$(dirname "$0")/app" || exit 1
export PATH="$HOME/.local/bin:$HOME/.claude/local:/usr/local/bin:$PATH"
NODE="$(cd .. && pwd)/node"; URL="http://localhost:${PORT:-4377}/"
if ! command -v claude >/dev/null 2>&1; then echo "Manca Claude Code: installalo da https://claude.com/claude-code, accedi, poi riapri."; exit 1; fi
if "$NODE" bin/open-when-ready.js --check "$URL"; then "$NODE" bin/open-when-ready.js "$URL"; exit 0; fi
echo "Rebel Company si sta avviando... Chiudi questa finestra per spegnere tutto."
"$NODE" bin/open-when-ready.js "$URL" &
export REBEL_SUPERVISED=1
while :; do "$NODE" $("$NODE" bin/sqlite-flag.js) server.js; [ $? -eq 75 ] || break; echo "Rebel Company si riavvia..."; done
L
chmod +x "$D/Avvia Rebel Company.sh" "$D/node"
printf 'Rebel Company %s (Linux)\n\n1) Installa Claude Code (https://claude.com/claude-code) e accedi.\n2) Esegui ./"Avvia Rebel Company.sh" da questa cartella: si apre il browser.\nI dati restano nella cartella app/data: per aggiornare, copia la cartella data nella nuova versione.\n' "$VER" > "$D/LEGGIMI.txt"
TGZ="$OUT/RebelCompany-linux-$ARCH-$VER.tar.gz"; rm -f "$TGZ"; tar -czf "$TGZ" -C "$STAGE" RebelCompany
echo "Archivio: $TGZ ($(du -h "$TGZ" | cut -f1))"
