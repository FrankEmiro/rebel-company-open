#!/bin/bash
# Builds the Windows package from a Mac: a zip with Node included and "Installa.bat" (double-click: installs for the user, shortcuts, starts).
# Usage: packaging/build-win.sh      Needs the network to download Node. Not signed: Windows shows SmartScreen the first time.
set -euo pipefail
NODE_V="v22.5.1"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; W="$ROOT/packaging/win"; OUT="$ROOT/dist"; STAGE="$OUT/stage-win"
VER="$(node -p "require('$ROOT/package.json').version")"
rm -rf "$STAGE"; mkdir -p "$STAGE/app" "$OUT"
cd "$ROOT" && cp -R server.js package.json public i18n lib bin LICENSE NOTICE.md "$STAGE/app/"
T="$(mktemp -d)"; curl -fsSL -o "$T/n.zip" "https://nodejs.org/dist/$NODE_V/node-$NODE_V-win-x64.zip"
unzip -q -j "$T/n.zip" "node-$NODE_V-win-x64/node.exe" -d "$STAGE"; rm -rf "$T"
cp "$W/Installa.bat" "$W/launcher.bat" "$W/launcher.vbs" "$W/Ferma Rebel Company.bat" "$STAGE/"
cp "$W/LEGGIMI.txt" "$STAGE/LEGGIMI.txt"
# Windows line ends, whatever the working copy has (cmd.exe misreads some scripts with Unix ones)
perl -pi -e 's/\r?\n/\r\n/' "$STAGE"/*.bat "$STAGE"/launcher.vbs "$STAGE/LEGGIMI.txt"
# icon from the logo (png inside an ico: valid for Windows Vista and later)
python3 - "$ROOT/docs/cyber-rebellion-logo.png" "$STAGE/icon.ico" <<'PY'
import struct,sys,subprocess,tempfile,os
src,dst=sys.argv[1],sys.argv[2]
t=tempfile.mktemp(suffix='.png'); subprocess.run(['sips','-z','256','256',src,'--out',t],check=True,stdout=subprocess.DEVNULL)
d=open(t,'rb').read(); os.remove(t)
open(dst,'wb').write(struct.pack('<HHH',0,1,1)+struct.pack('<BBBBHHII',0,0,0,0,1,32,len(d),22)+d)
PY
ZIP="$OUT/RebelCompany-win-x64-$VER.zip"; rm -f "$ZIP"; (cd "$STAGE" && zip -qr "$ZIP" .)
echo "Zip: $ZIP ($(du -h "$ZIP" | cut -f1))"
