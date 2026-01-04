# Bot Management Guide

## ✅ Both Bots Running 24/7 with PM2

Your bots are now managed by **PM2** (Node Process Manager) and will:
- ✅ Run continuously in the background
- ✅ Auto-restart if they crash
- ✅ Auto-restart on computer reboot (manual setup)
- ✅ Manage memory limits (500MB max each)
- ✅ Log all activity to files

---

## 📊 Current Status

Both bots are **ONLINE**:
- **XLR Bot** (ID: 0) - Main bot with 41 commands
- **Security Bot** (ID: 1) - Security monitoring & status updates

Both are logging to:
- `D:\dcbot\logs\main-bot-*.log`
- `D:\dcbot\security-bot\logs\security-bot-*.log`

---

## 🔧 Commands

### Quick Start
```bash
# Start both bots
pm2 start ecosystem.config.js

# Stop both bots
pm2 stop all

# Restart both bots
pm2 restart all

# Check status
pm2 status

# View live logs
pm2 logs

# View specific bot logs (main bot)
pm2 logs 0

# View specific bot logs (security bot)
pm2 logs 1

# Delete from PM2
pm2 delete all
```

### PowerShell Script
```powershell
# Using the management script (from D:\dcbot directory)

# Check status
.\manage-bots.ps1 -Command status

# Start bots
.\manage-bots.ps1 -Command start

# Stop bots
.\manage-bots.ps1 -Command stop

# Restart bots
.\manage-bots.ps1 -Command restart

# View logs
.\manage-bots.ps1 -Command logs
```

### Batch File
```batch
# Run from D:\dcbot directory
start-bots.bat
```

---

## 📋 What's Running

### XLR Bot (Main)
- **Status**: 🟢 ONLINE
- **Process ID**: 0
- **Mode**: fork
- **Commands**: 41
- **Events**: 8
- **Features**: 
  - Security filters (DM blocking, invite filtering, mention spam)
  - Rate limiting & cooldowns
  - Command logging
  - Status updates to #xlr-status-bot

### Security Bot
- **Status**: 🟢 ONLINE  
- **Process ID**: 1
- **Mode**: fork
- **Commands**: 4 (status, alerts, members, bans)
- **Events**: 4 (member tracking, ban logging, status updates)
- **Owner-Only**: Yes (only you can use commands)
- **Features**:
  - Real-time security monitoring
  - Member join/leave tracking
  - Ban event logging
  - Automatic threat level detection
  - Status updates to #xlr-status-bot

---

## 📍 Status Updates

Both bots post to **#xlr-status-bot** every 5 minutes:
- ✅ Main bot status (uptime, memory, guild count)
- ✅ Security bot status (threat level, active alerts, member activity)

---

## 🔄 Auto-Restart on Windows Startup

To auto-start bots when Windows starts:

### Method 1: Task Scheduler (Recommended)
1. Press `Win + R`, type `taskschd.msc`
2. Create Basic Task:
   - **Name**: "Start Discord Bots"
   - **Trigger**: "At startup"
   - **Action**: 
     - **Program**: `cmd.exe`
     - **Arguments**: `/c "cd D:\dcbot && pm2 restart all"`
3. Check "Run with highest privileges"

### Method 2: Startup Folder
1. Press `Win + R`, type `shell:startup`
2. Create shortcut to `D:\dcbot\start-bots.bat`

---

## 🆘 Troubleshooting

### Bots offline?
```bash
pm2 status  # Check status
pm2 logs    # Check logs
pm2 restart all  # Restart
```

### High memory usage?
```bash
pm2 monit  # Monitor resources
```

### Check specific errors
```bash
# Main bot errors
type D:\dcbot\logs\main-bot-error.log

# Security bot errors
type D:\dcbot\security-bot\logs\security-bot-error.log
```

---

## 📊 Monitoring

### View all processes
```bash
pm2 list
```

### Real-time monitoring
```bash
pm2 monit
```

### Clear logs
```bash
pm2 flush
```

### Save current state
```bash
pm2 save
```

---

## ✨ Features Summary

| Feature | Main Bot | Security Bot |
|---------|----------|--------------|
| 24/7 Online | ✅ | ✅ |
| Auto-Restart | ✅ | ✅ |
| Memory Management | ✅ | ✅ |
| Logging | ✅ | ✅ |
| Status Updates | ✅ | ✅ |
| Commands | 41 | 4 |
| Owner-Only | No | Yes |
| Security Monitoring | ✅ | ✅ |

---

**Last Updated**: January 3, 2026  
**Management Tool**: PM2 (Node Process Manager)  
**Status**: Both bots ONLINE and monitored
