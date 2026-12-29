@echo off
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install it from https://nodejs.org/ and try again.
  pause
  exit /b 1
)
if not exist "node_modules\vite\bin\vite.js" (
  echo Installing dependencies for the first time...
  call npm install
  if errorlevel 1 (
    echo Installation failed. Please check your internet connection and try again.
    pause
    exit /b 1
  )
)
echo Keep this window open while using Backdrop Studio.
call npm run dev -- --open
if errorlevel 1 pause
