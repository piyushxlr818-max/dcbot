@echo off
REM Setup PM2 as a Windows service for automatic bot startup
REM Run this as Administrator

echo ========================================
echo PM2 Windows Service Setup
echo ========================================
echo.

REM Check if PM2 is installed globally
echo Checking PM2 installation...
npm list -g pm2 >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Installing PM2 globally...
    npm install -g pm2
    if %ERRORLEVEL% NEQ 0 (
        echo Failed to install PM2. Please run as Administrator.
        pause
        exit /b 1
    )
) else (
    echo PM2 is already installed globally.
)

echo.
echo Installing PM2 Windows service...
pm2 install pm2-windows-startup

echo.
echo Setting up bot to run with PM2...
cd /d "%~dp0"
pm2 start ecosystem.config.js --name "dcbot-manager"

echo.
echo Saving PM2 process list...
pm2 save

echo.
echo Creating Windows startup task...
pm2 startup windows-startup -u %USERNAME%

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Your bots will now:
echo - Auto-start when Windows starts
echo - Auto-restart if they crash
echo - Run continuously in the background
echo.
echo Useful Commands:
echo   pm2 list              - Show all running processes
echo   pm2 logs              - View bot logs
echo   pm2 restart all       - Restart all bots
echo   pm2 stop all          - Stop all bots
echo   pm2 delete all        - Remove all processes
echo.
pause
