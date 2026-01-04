# Always-Active Bot Setup Guide

## Overview
This guide will help you set up your Discord bots to run **24/7**, even when your PC is turned off or closed.

> **Note:** To truly have the bot running 24/7 when your PC is off, you need a cloud server. However, this setup will keep the bot running continuously while your PC is on and auto-restart it if it crashes.

## Setup Methods

### Option 1: Automatic Setup (Recommended)

#### Using PowerShell (Easiest)
1. **Right-click** `Setup-PM2-Windows.ps1`
2. Select **"Run with PowerShell"**
3. Click **"Run anyway"** if you see a security prompt
4. The script will automatically:
   - Install PM2 (process manager)
   - Start both bots
   - Configure Windows to auto-start them on boot
   - Verify everything is working

#### Using Batch File
1. **Right-click** `setup-pm2-windows.bat`
2. Select **"Run as Administrator"**
3. Wait for completion and follow the prompts

### Option 2: Manual Setup

If you prefer to set up manually, follow these steps:

```powershell
# 1. Install PM2 globally
npm install -g pm2

# 2. Install Windows startup plugin
pm2 install pm2-windows-startup

# 3. Start your bots from the dcbot directory
cd D:\dcbot
pm2 start ecosystem.config.js

# 4. Save the process list
pm2 save

# 5. Create Windows startup configuration
pm2 startup windows-startup -u %USERNAME%

# 6. Verify setup
pm2 list
```

## Features Already Configured

Your `ecosystem.config.js` already includes:

✅ **Auto-restart**: Bots restart automatically if they crash  
✅ **Memory limit**: Restarts if memory usage exceeds 500MB  
✅ **Logging**: All errors and output logged to `/logs/`  
✅ **Graceful shutdown**: 5-second timeout before force killing  

## Managing Your Bots

### View all running processes
```powershell
pm2 list
```

### View live logs
```powershell
pm2 logs
```

### View specific bot logs
```powershell
pm2 logs "XLR Bot"
pm2 logs "Security Bot"
```

### Restart all bots
```powershell
pm2 restart all
```

### Restart specific bot
```powershell
pm2 restart "XLR Bot"
```

### Stop all bots
```powershell
pm2 stop all
```

### Stop specific bot
```powershell
pm2 stop "XLR Bot"
```

### Remove all processes
```powershell
pm2 delete all
```

### Restart Windows startup service
```powershell
pm2 startup windows-startup -u %USERNAME%
```

## Verification Steps

### 1. Check if PM2 is installed
```powershell
pm2 --version
```

### 2. Verify bots are running
```powershell
pm2 list
```
You should see both "XLR Bot" and "Security Bot" with status "online"

### 3. Check bot logs
```powershell
pm2 logs
```
Look for "Ready!" message confirming Discord connection

### 4. Test auto-restart
- Open Task Manager (Ctrl+Shift+Esc)
- Find the Node.js process running your bot
- Right-click and select "End Task"
- Wait 5 seconds, then run `pm2 list` again
- The bot should have restarted automatically

### 5. Test Windows startup
- Restart your PC (`shutdown /r /t 0`)
- After restart, open PowerShell and run `pm2 list`
- Both bots should be running

## Troubleshooting

### PM2 not starting bots on Windows startup
```powershell
# Re-run the startup command
pm2 startup windows-startup -u %USERNAME%

# Or use this command
pm2 install pm2-windows-startup
pm2 save
```

### Bots not appearing in `pm2 list`
```powershell
# Navigate to dcbot directory
cd D:\dcbot

# Start PM2 with ecosystem config
pm2 start ecosystem.config.js
```

### Want to see what PM2 is doing
```powershell
# Enable PM2 debug mode
set PM2_DEBUG=true
pm2 list
```

### Permission denied errors
- Right-click PowerShell/Command Prompt
- Select "Run as Administrator"
- Try again

### Check Windows Task Scheduler
- Press `Win + R`
- Type `taskschd.msc`
- Look for PM2 startup tasks
- Verify they are enabled

## How It Works

1. **PM2** (Process Manager 2) runs in the background and manages your Node.js bots
2. **Windows Startup Task** tells PM2 to start when Windows boots
3. **Auto-restart** keeps bots running if they crash
4. **Logging** tracks all errors in `/logs/` directory

## Daily Commands You'll Need

```powershell
# Open PowerShell and use these:

pm2 list                 # Check bot status
pm2 logs                 # View real-time logs
pm2 restart all          # Restart if stuck
pm2 stop all             # Stop bots when done
pm2 save                 # Save current state
```

## Uninstalling PM2 (If needed)

```powershell
# Remove all processes
pm2 delete all

# Disable Windows startup
pm2 unstartup windows-startup

# Uninstall PM2 globally
npm uninstall -g pm2
```

## Need Help?

### Check logs for errors:
```powershell
pm2 logs "XLR Bot"
pm2 logs "Security Bot"
```

### Look for:
- Missing environment variables (.env file)
- Discord token issues
- Memory usage spikes
- Permission errors

## Advanced: Running on Cloud Server (24/7 Operation)

For true 24/7 operation when your PC is off, consider hosting on:
- **Heroku** (free tier available)
- **AWS** (free tier available)
- **DigitalOcean** ($5/month)
- **Replit** (free)
- **Railway** (free tier)

This would require uploading your code to a cloud platform, but provides true always-online operation.

---

**Last Updated:** January 4, 2026
