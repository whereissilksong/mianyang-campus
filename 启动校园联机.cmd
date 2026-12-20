@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
    echo Please install Node.js LTS from https://nodejs.org/ and try again.
    pause
    exit /b 1
)
if not exist "node_modules\ws\package.json" (
    echo Extract the complete archive or run npm ci --omit=dev first.
    pause
    exit /b 1
)
echo Starting the campus on this network. Use only on a trusted LAN.
node serve.mjs --lan
pause
