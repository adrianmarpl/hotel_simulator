#!/bin/bash
# Podgląd resortu w przeglądarce. Dwuklik w Finderze uruchamia lokalny serwer i otwiera Chrome.
# Zamknij to okno Terminala, aby zatrzymać serwer.
cd "$(dirname "$0")/.." || exit 1
python3 Scripts/build_web.py || exit 1
cd Web || exit 1
PORT=8765
python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT
sleep 1
open -a "Google Chrome" "http://127.0.0.1:$PORT/" 2>/dev/null || open "http://127.0.0.1:$PORT/"
echo "Podgląd działa: http://127.0.0.1:$PORT  (zamknij to okno, aby zatrzymać)"
wait $SERVER
