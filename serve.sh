#!/bin/sh
cd "$(dirname "$0")"
echo "Starting local server at http://localhost:8000 ..."
echo "Open http://localhost:8000/guitared.html in your browser."
echo "Press Ctrl+C to stop."
if command -v python3 >/dev/null 2>&1; then
  python3 -m http.server 8000
elif command -v python >/dev/null 2>&1; then
  python -m http.server 8000
else
  echo "Python not found. Please install Python or use another static server."
  exit 1
fi