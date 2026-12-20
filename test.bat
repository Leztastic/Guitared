@echo off
rem Runs tests/smoke.py.
rem Add --fuzz to also run tests/fuzz.py (takes 2-3 minutes).
rem Add --release to also run tools/release-check.py.
rem Both options can be used together, in any order.
cd /d "%~dp0"
set "PY=python"
if exist ".venv\Scripts\python.exe" (
  set "PY=.venv\Scripts\python.exe"
  set "PLAYWRIGHT_BROWSERS_PATH=0"
)
rem Use the py launcher when plain python is not on PATH.
where python >nul 2>nul
if not "%errorlevel%"=="0" (
  if not exist ".venv\Scripts\python.exe" (
    where py >nul 2>nul
    if "%errorlevel%"=="0" set "PY=py"
  )
)
set "FUZZ=0"
set "RELEASE=0"
:args
if "%~1"=="" goto :run
if /I "%~1"=="--fuzz" set "FUZZ=1"
if /I "%~1"=="--release" set "RELEASE=1"
if /I not "%~1"=="--fuzz" if /I not "%~1"=="--release" (
  echo Unknown option: %~1
  echo Use --fuzz and/or --release.
  exit /b 2
)
shift
goto :args
:run
%PY% tests\smoke.py
if not "%errorlevel%"=="0" goto :fail
if "%FUZZ%"=="1" (
  %PY% tests\fuzz.py
  if not "%errorlevel%"=="0" goto :fail
)
if "%RELEASE%"=="1" (
  %PY% tools\release-check.py
  if not "%errorlevel%"=="0" goto :fail
)
echo.
echo PASS
exit /b 0
:fail
echo.
echo FAIL
exit /b 1
