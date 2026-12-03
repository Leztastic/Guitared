@echo off
cd /d "%~dp0"
echo Starting local server at http://localhost:8000 ...
echo Open http://localhost:8000/guitared.html in your browser.
echo Press Ctrl+C to stop.
python -m http.server 8000 2>nul || python3 -m http.server 8000
pause
