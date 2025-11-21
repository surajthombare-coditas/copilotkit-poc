@echo off
echo Starting Copilot App on port 3001...
echo.

cd /d "%~dp0"

echo Checking dependencies...
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
)

echo.
echo Starting the app...
call npm run dev










