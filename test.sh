#!/bin/sh
# Runs tests/smoke.py.
# Add --fuzz to also run tests/fuzz.py (takes 2-3 minutes).
# Add --release to also run tools/release-check.py.
# Both options can be used together, in any order.
cd "$(dirname "$0")" || exit 1
FUZZ=0
RELEASE=0
for a in "$@"; do
  case "$a" in
    --fuzz) FUZZ=1 ;;
    --release) RELEASE=1 ;;
    *) echo "Unknown option: $a"; echo "Use --fuzz and/or --release."; exit 2 ;;
  esac
done
if [ -x ".venv/bin/python" ]; then
  PY=".venv/bin/python"
  PLAYWRIGHT_BROWSERS_PATH=0
  export PLAYWRIGHT_BROWSERS_PATH
elif command -v python3 >/dev/null 2>&1; then
  PY="python3"
elif command -v python >/dev/null 2>&1; then
  PY="python"
else
  echo "Python 3 was not found. Install it from https://www.python.org/downloads/"
  exit 1
fi
"$PY" tests/smoke.py || { echo; echo FAIL; exit 1; }
if [ "$FUZZ" = "1" ]; then
  "$PY" tests/fuzz.py || { echo; echo FAIL; exit 1; }
fi
if [ "$RELEASE" = "1" ]; then
  "$PY" tools/release-check.py || { echo; echo FAIL; exit 1; }
fi
echo
echo PASS
