#!/bin/bash
# Doppio clic: ferma Rebel Company (il server in background).
PID=$(lsof -tiTCP:${PORT:-4377} -sTCP:LISTEN 2>/dev/null)
if [ -n "$PID" ]; then kill $PID && echo "Rebel Company fermata."; else echo "Rebel Company non era in funzione."; fi
sleep 2
