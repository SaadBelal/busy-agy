@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 18+ is required to install Busy Agy.
  echo Download it from https://nodejs.org/ and run this file again.
  pause
  exit /b 1
)
node scripts/install.mjs
echo.
echo Next step in Antigravity:
echo   1. Open Plugins ^> Busy Agy ^> Themes
echo   2. Click Apply on "Busy Agy" (Dark or Light)
echo.
pause
