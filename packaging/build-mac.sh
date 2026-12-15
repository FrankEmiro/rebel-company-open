#!/bin/bash
# Builds "Rebel Company.app" (Node included, icon, no Terminal) and zips it for macOS.
# Usage: packaging/build-mac.sh [x64|arm64]   (x64 = Intel Mac, arm64 = Apple chip). Needs the network to download Node.
set -euo pipefail
ARCH="${1:-arm64}"; NODE_V="v22.5.1"
case "$ARCH" in x64|arm64) ;; *) echo "arch: x64 or arm64"; exit 1;; esac
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; M="$ROOT/packaging/mac"
OUT="$ROOT/dist"; STAGE="$OUT/stage-$ARCH"; APP="$STAGE/Rebel Company.app"; RES="$APP/Contents/Resources"
VER="$(node -p "require('$ROOT/package.json').version" 2>/dev/null || echo dev)"
rm -rf "$STAGE"; mkdir -p "$APP/Contents/MacOS" "$RES/app"
cd "$ROOT" && cp -R server.js package.json public i18n lib bin LICENSE NOTICE.md "$RES/app/"
# NODE_BIN=/path/to/node reuses a Node already on this computer (same version and architecture) instead of downloading it
if [ -n "${NODE_BIN:-}" ]; then cp "$NODE_BIN" "$RES/node"; else
curl -fsSL "https://nodejs.org/dist/$NODE_V/node-$NODE_V-darwin-$ARCH.tar.gz" | tar -xz -C "$STAGE" "node-$NODE_V-darwin-$ARCH/bin/node"
mv "$STAGE/node-$NODE_V-darwin-$ARCH/bin/node" "$RES/node"; rm -rf "$STAGE/node-$NODE_V-darwin-$ARCH"
fi
cp "$M/launcher.sh" "$APP/Contents/MacOS/RebelCompany"; chmod +x "$APP/Contents/MacOS/RebelCompany" "$RES/node"
sed "s/__VERSION__/$VER/g" "$M/Info.plist" > "$APP/Contents/Info.plist"
# icon from the logo
IS="$STAGE/icon.iconset"; mkdir -p "$IS"
for s in 16 32 128 256 512; do
  sips -z $s $s "$ROOT/docs/cyber-rebellion-logo.png" --out "$IS/icon_${s}x${s}.png" >/dev/null
  sips -z $((s*2)) $((s*2)) "$ROOT/docs/cyber-rebellion-logo.png" --out "$IS/icon_${s}x${s}@2x.png" >/dev/null
done
iconutil -c icns "$IS" -o "$RES/icon.icns"; rm -rf "$IS"
# ad-hoc signature (not notarised: the first time macOS asks for right-click > Open)
codesign --force --deep --sign - "$APP" >/dev/null 2>&1 || echo "warning: ad-hoc signature failed"
cp "$M/stop.command" "$STAGE/Ferma Rebel Company.command"; chmod +x "$STAGE/Ferma Rebel Company.command"
ZIP="$OUT/RebelCompany-mac-$ARCH-$VER.zip"; rm -f "$ZIP"
mkdir -p "$STAGE/_z" && mv "$APP" "$STAGE/Ferma Rebel Company.command" "$STAGE/_z/"
ditto -c -k "$STAGE/_z" "$ZIP"      # ditto keeps the app's signature and attributes intact
# disk image: the app, a shortcut to Applications and the instructions for the first opening
DMG="$OUT/RebelCompany-mac-$ARCH-$VER.dmg"; rm -f "$DMG"; D="$STAGE/_d"; rm -rf "$D"; mkdir -p "$D"
cp -R "$STAGE/_z/Rebel Company.app" "$D/"; cp "$STAGE/_z/Ferma Rebel Company.command" "$D/"; cp "$M/LEGGIMI.txt" "$D/LEGGIMI - come si apre.txt"; ln -s /Applications "$D/Applicazioni"
hdiutil create -quiet -volname "Rebel Company" -srcfolder "$D" -fs HFS+ -size 250m -ov -format UDZO "$DMG" && echo "Dmg: $DMG ($(du -h "$DMG" | cut -f1))"
echo "Done: $ZIP ($(du -h "$ZIP" | cut -f1))"; file "$STAGE/_z/Rebel Company.app/Contents/Resources/node" | sed 's/.*: //'
