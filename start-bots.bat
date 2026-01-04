@echo off
REM Start Discord Bots with PM2
REM This script keeps both bots running continuously

cd /d D:\dcbot

REM Check if PM2 is installed
where pm2 >nul 2>nul
if %errorlevel% neq 0 (
    echo Installing PM2...
    npm install -g pm2
)

REM Kill any existing processes
pm2 delete all >nul 2>nul

REM Start both bots
echo Starting XLR Bot and Security Bot...
pm2 start ecosystem.config.js

REM Show status
pm2 status

echo.
echo ========================================
echo Both bots are now running!
echo Run 'pm2 status' to check status
echo Run 'pm2 logs' to view logs
echo ========================================
