@echo off
rem Serves this folder at http://localhost:8000/ so the mic/tuner works
rem (browsers block microphone access on file:// pages).
cd /d "%~dp0"
echo Starting Guitared at http://localhost:8000/
echo Keep this window open while you practice. Close it when done.
echo.
where py >nul 2>nul
if %errorlevel%==0 (
  start "" /b cmd /c "timeout /t 1 /nobreak >nul && start "" http://localhost:8000/"
  py -m http.server 8000 --bind 127.0.0.1
  goto :end
)
where node >nul 2>nul
if %errorlevel%==0 (
  start "" /b cmd /c "timeout /t 1 /nobreak >nul && start "" http://localhost:8000/"
  node serve.js
  goto :end
)
where python >nul 2>nul
if %errorlevel%==0 (
  start "" /b cmd /c "timeout /t 1 /nobreak >nul && start "" http://localhost:8000/"
  python -m http.server 8000 --bind 127.0.0.1
  goto :end
)
echo Python 3 or Node was not found, so nothing could be served.
echo Install Python (python.org) or Node, or just host the folder on any static host.
pause
:end
