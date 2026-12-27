#!/bin/sh
# Serves this folder at http://localhost:8000/ so the mic/tuner works
# (browsers block microphone access on file:// pages).
cd "$(dirname "$0")" || exit 1
URL="http://localhost:8000/"
echo "Starting Guitared at $URL"
echo "Keep this window open while you practice. Close it when done."
echo
open_browser() {
  ( sleep 1; (command -v open >/dev/null 2>&1 && open "$URL") || (command -v xdg-open >/dev/null 2>&1 && xdg-open "$URL") ) >/dev/null 2>&1 &
}
if command -v python3 >/dev/null 2>&1; then
  open_browser
  exec python3 -m http.server 8000 --bind 127.0.0.1
elif command -v python >/dev/null 2>&1; then
  open_browser
  exec python -m http.server 8000 --bind 127.0.0.1
elif command -v node >/dev/null 2>&1; then
  open_browser
  exec node serve.js
fi
echo "Python 3 or Node was not found, so nothing could be served."
echo "Install Python or Node, or host this folder on any static host."
