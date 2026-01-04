# Discord Bots Auto-Start Script
# This script manages both bots and keeps them running continuously

param(
    [ValidateSet('start', 'stop', 'restart', 'status', 'logs')]
    [string]$Command = 'status'
)

$BotPath = 'D:\dcbot'

function Start-Bots {
    Write-Host "🚀 Starting both bots with PM2..." -ForegroundColor Green
    Set-Location $BotPath
    pm2 start ecosystem.config.js
    Write-Host "✅ Bots started!" -ForegroundColor Green
    Show-Status
}

function Stop-Bots {
    Write-Host "⏹️  Stopping bots..." -ForegroundColor Yellow
    pm2 stop all
    Write-Host "✅ Bots stopped!" -ForegroundColor Green
}

function Restart-Bots {
    Write-Host "🔄 Restarting bots..." -ForegroundColor Yellow
    pm2 restart all
    Write-Host "✅ Bots restarted!" -ForegroundColor Green
    Show-Status
}

function Show-Status {
    Write-Host "`n📊 Bot Status:" -ForegroundColor Cyan
    pm2 status
}

function Show-Logs {
    Write-Host "📋 Live Bot Logs (Ctrl+C to exit):" -ForegroundColor Cyan
    pm2 logs
}

# Execute command
switch ($Command) {
    'start' { Start-Bots }
    'stop' { Stop-Bots }
    'restart' { Restart-Bots }
    'status' { Show-Status }
    'logs' { Show-Logs }
    default { Show-Status }
}
