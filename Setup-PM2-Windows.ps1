# PM2 Windows Setup Script
# Run as Administrator

Write-Host "========================================"
Write-Host "PM2 Windows Service Setup"
Write-Host "========================================"
Write-Host ""

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "This script must be run as Administrator!" -ForegroundColor Red
    Write-Host "Please run PowerShell as Administrator and try again."
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "Checking PM2 installation..." -ForegroundColor Cyan
npm list -g pm2 | Out-Null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Installing PM2 globally..." -ForegroundColor Yellow
    npm install -g pm2
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Failed to install PM2!" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
} else {
    Write-Host "PM2 is already installed." -ForegroundColor Green
}

Write-Host ""
Write-Host "Installing PM2 Windows service plugin..." -ForegroundColor Cyan
pm2 install pm2-windows-startup

Write-Host ""
Write-Host "Setting up bots with PM2..." -ForegroundColor Cyan
Push-Location $PSScriptRoot
pm2 start ecosystem.config.js --name "dcbot-manager"
Pop-Location

Write-Host ""
Write-Host "Saving PM2 configuration..." -ForegroundColor Cyan
pm2 save

Write-Host ""
Write-Host "Creating Windows startup task..." -ForegroundColor Cyan
pm2 startup windows-startup -u $env:USERNAME

Write-Host ""
Write-Host "========================================"
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "========================================"
Write-Host ""
Write-Host "Your bots will now:" -ForegroundColor Green
Write-Host "✓ Auto-start when Windows boots"
Write-Host "✓ Auto-restart if they crash"
Write-Host "✓ Run continuously in the background"
Write-Host ""
Write-Host "Useful Commands:" -ForegroundColor Cyan
Write-Host "  pm2 list              - Show all running processes"
Write-Host "  pm2 logs              - View bot logs"
Write-Host "  pm2 restart all       - Restart all bots"
Write-Host "  pm2 stop all          - Stop all bots"
Write-Host "  pm2 delete all        - Remove all processes"
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "1. Restart your PC to verify auto-start works"
Write-Host "2. Check logs: pm2 logs"
Write-Host "3. Monitor processes: pm2 list"
Write-Host ""
Read-Host "Press Enter to exit" | Out-Null
