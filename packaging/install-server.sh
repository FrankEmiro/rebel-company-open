#!/bin/bash
# Installs Rebel Company on an Ubuntu/Debian server (a VPS or a computer that stays on), as a service that restarts by itself.
# Run it as root:   sudo bash install-server.sh [--listen ADDRESS] [--tailscale]
#   --tailscale   also installs Tailscale (you then sign in with `sudo tailscale up`); the app listens on the Tailscale address
#   --listen X    address the app listens on (default: the Tailscale address if there is one, otherwise 127.0.0.1 = reachable only with an SSH tunnel)
# Afterwards, as the "rebel" user: sign in to Claude once (`claude`, then /login) with your subscription. Guide: docs/RUN-ON-A-SERVER.md
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Run this as root: sudo bash $0"; exit 1; }
command -v apt-get >/dev/null || { echo "This script is for Ubuntu/Debian (apt)."; exit 1; }

LISTEN=""; TS=0
while [ $# -gt 0 ]; do
  case "$1" in
    --listen) LISTEN="${2:-}"; shift 2 ;;
    --tailscale) TS=1; shift ;;
    *) echo "Unknown option: $1"; exit 1 ;;
  esac
done
APP_USER=rebel
APP_DIR=/opt/rebel-company
DATA_DIR=/var/lib/rebel-company
REPO=https://github.com/FrankEmiro/rebel-company-open.git
PORT_=4377

echo "1/6 Packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq curl ca-certificates git >/dev/null

echo "2/6 Node.js"
need_node=1
if command -v node >/dev/null 2>&1; then node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)' && need_node=0; fi
if [ "$need_node" = 1 ]; then
  curl -fsSL https://deb.nodesource.com/setup_24.x | bash - >/dev/null
  apt-get install -y -qq nodejs >/dev/null
fi
NODE_BIN="$(command -v node)"; echo "   Node $(node -p process.versions.node)"

echo "3/6 User and program"
id "$APP_USER" >/dev/null 2>&1 || useradd --create-home --shell /bin/bash "$APP_USER"
if [ -d "$APP_DIR/.git" ]; then sudo -u "$APP_USER" -H git -C "$APP_DIR" pull --ff-only -q; else git clone -q --depth 1 "$REPO" "$APP_DIR"; fi
mkdir -p "$DATA_DIR"; chown -R "$APP_USER":"$APP_USER" "$APP_DIR" "$DATA_DIR"; chmod 700 "$DATA_DIR"

echo "4/6 Claude Code (installed for the $APP_USER user)"
if ! sudo -u "$APP_USER" -H bash -lc 'command -v claude >/dev/null || [ -x "$HOME/.local/bin/claude" ]'; then
  sudo -u "$APP_USER" -H bash -c 'set -o pipefail; curl -fsSL https://claude.ai/install.sh | bash' || echo "   Claude Code did not install: install it by hand as the $APP_USER user (see the guide)."
fi

if [ "$TS" = 1 ]; then
  echo "   Tailscale"
  command -v tailscale >/dev/null 2>&1 || curl -fsSL https://tailscale.com/install.sh | sh >/dev/null
fi
if [ -z "$LISTEN" ]; then
  LISTEN="$(tailscale ip -4 2>/dev/null | head -n1 || true)"; [ -n "$LISTEN" ] || LISTEN=127.0.0.1
fi

echo "5/6 Access passphrase"
if [ ! -s "$DATA_DIR/access.json" ] && [ "$LISTEN" != 127.0.0.1 ]; then
  if [ -t 0 ]; then sudo -u "$APP_USER" -H env OFFICE_DATA="$DATA_DIR" "$NODE_BIN" "$APP_DIR/bin/set-passphrase.js"
  else echo "   No terminal: set it later with:  sudo -u $APP_USER env OFFICE_DATA=$DATA_DIR $NODE_BIN $APP_DIR/bin/set-passphrase.js"; fi
fi

echo "6/6 Service"
cat > /etc/systemd/system/rebel-company.service <<UNIT
[Unit]
Description=Rebel Company
After=network-online.target tailscaled.service
Wants=network-online.target

[Service]
User=$APP_USER
WorkingDirectory=$APP_DIR
Environment=PORT=$PORT_
Environment=REBEL_SUPERVISED=1
Environment=OFFICE_HOST=$LISTEN
Environment=OFFICE_DATA=$DATA_DIR
ExecStart=$NODE_BIN $APP_DIR/server.js
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable rebel-company >/dev/null 2>&1
if [ "$LISTEN" != 127.0.0.1 ] && [ ! -s "$DATA_DIR/access.json" ]; then
  echo "The service is installed but NOT started: set the passphrase first (command above), then:  sudo systemctl start rebel-company"
else
  systemctl restart rebel-company; sleep 3
  systemctl is-active --quiet rebel-company && echo "Rebel Company is running on $LISTEN:$PORT_" || { echo "It did not start: journalctl -u rebel-company -n 30"; exit 1; }
fi
echo
echo "Next: sign in to Claude once:  sudo -u $APP_USER -H bash -lc claude   (then /login)"
[ "$LISTEN" = 127.0.0.1 ] && echo "To open the app from your computer:  ssh -L $PORT_:localhost:$PORT_ USER@THIS-SERVER   then  http://localhost:$PORT_"
[ "$TS" = 1 ] && echo "Tailscale: run  sudo tailscale up  (sign in), then restart:  sudo systemctl restart rebel-company"
exit 0
