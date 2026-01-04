# Logging System Setup Guide

## ✅ Installation Complete!

Your Discord bot now has a comprehensive logging system with voice logs, chat logs, and channel logs.

## 📋 What Was Added

### New Event Handlers (3 files)
1. **`events/voiceLogs.js`** - Tracks voice channel activity
2. **`events/chatLogs.js`** - Records all chat messages
3. **`events/channelLogs.js`** - Monitors channel changes

### New Commands (4 files)
1. **`commands/voicelog.js`** - `/voicelog` command
2. **`commands/chatlog.js`** - `/chatlog` command
3. **`commands/channellog.js`** - `/channellog` command
4. **`commands/alllogs.js`** - `/alllogs` command

### Data Storage
- **`data/logs.json`** - Central log storage file

### Documentation
- **`LOGGING_SYSTEM.md`** - Complete feature documentation

## 🚀 Quick Start

### 1. Deploy Commands
Run your deploy script to register the new commands:
```bash
node deploy-commands.js
```

### 2. Start the Bot
```bash
node index.js
```

You should see messages like:
```
✓ Loaded command: voicelog
✓ Loaded command: chatlog
✓ Loaded command: channellog
✓ Loaded command: alllogs
✓ Loaded event: voiceStateUpdate
✓ Loaded event: messageCreate
✓ Loaded event: channelCreate
✓ Loaded event: channelDelete
✓ Loaded event: channelUpdate
```

## 📊 Available Commands

### Voice Logs
```
/voicelog [limit] [user]
```
View who joined, left, switched channels, or changed mute/deafen status

### Chat Logs
```
/chatlog [limit] [channel] [user]
```
View message history with filters for specific channels or users

### Channel Logs
```
/channellog [limit] [action]
```
Track channel creation, deletion, and modifications

### All Logs Summary
```
/alllogs
/alllogs action:clear
```
View statistics and optionally clear all logs (admin only)

## 🔧 Configuration

All logs are stored in `data/logs.json` with a default maximum of **1000 logs per category**.

To change this limit, edit `data/logs.json`:
```json
{
  "voiceLogs": [],
  "chatLogs": [],
  "channelLogs": [],
  "maxLogsPerCategory": 5000
}
```

## ✨ Features

- ✅ Automatic voice activity tracking
- ✅ Complete message history logging
- ✅ Channel modification monitoring
- ✅ Filterable log views
- ✅ Admin-only log clearing
- ✅ Statistics and summaries
- ✅ Lightweight storage system

## 📝 Notes

- Bot messages are **excluded** from chat logs
- Message content is limited to **500 characters**
- Old logs are automatically cleaned up when exceeding limits
- All timestamps are in **UTC ISO format**

## 🔐 Permissions Required

The bot needs these permissions:
- Read Messages/View Channels
- Send Messages
- Embed Links
- Read Message History
- View Audit Log (optional, recommended)

---

For detailed information about all logging features, see **LOGGING_SYSTEM.md**
