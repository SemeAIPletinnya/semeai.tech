@echo off
setlocal
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 20 or newer is required.
  echo https://nodejs.org/
  pause
  exit /b 1
)
set "AXIOM_SEED_REPOSITORY="
set /p "AXIOM_SEED_REPOSITORY=Full path to a local Git repository: "
if not defined AXIOM_SEED_REPOSITORY (
  echo No repository path was provided.
  pause
  exit /b 1
)
node "%~dp0app\server.mjs" --repo "%AXIOM_SEED_REPOSITORY%"
if errorlevel 1 pause
