# Discord Security Bot - Owner Only

Separate bot for monitoring and reporting server security status.

## 🔒 OWNER-ONLY BOT

**All commands can ONLY be executed by the bot owner** (specified in `.env` with `OWNER_ID`)

## 📋 Available Commands

### `/status`
Get comprehensive security status of the server
- Threat level (Critical, High, Medium, Low)
- Server statistics (members, roles, channels)
- Recent activity (joins, leaves in last hour)
- Active alerts

### `/alerts`
View all active security alerts
- Displays severity level for each alert
- Shows alert timestamp and description
- Lists recent critical issues

### `/members`
Detailed member activity information
- Total member count (humans vs bots)
- Members with roles
- Recent joins (last 10)
- Recent leaves (last 10)

### `/bans`
View active bans and ban information
- Lists all banned users
- Shows ban reasons
- User IDs and tags

## 🛡️ Automatic Security Monitoring

The bot automatically tracks and logs:
- ✓ Member joins/leaves
- ✓ Ban events
- ✓ New account detection (< 24 hours old)
- ✓ Activity patterns

## 🚀 Setup Instructions

### 1. Create Second Discord Bot Application
1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and name it "Security Bot"
3. Go to "Bot" section and click "Add Bot"
4. Copy the token and update `SECURITY_BOT_TOKEN` in `.env`
5. Go to "General Information" and copy Client ID → update `SECURITY_BOT_CLIENT_ID`

### 2. Configure .env
```env
SECURITY_BOT_TOKEN=your_bot_token_here
SECURITY_BOT_CLIENT_ID=your_client_id_here
OWNER_ID=your_discord_id_here
```

### 3. Invite Bot to Server
1. Go to "OAuth2" → "URL Generator"
2. Select scopes: `bot`, `applications.commands`
3. Select permissions:
   - Read Messages/View Channels
   - Send Messages
   - View Audit Log
   - Ban Members
4. Copy the URL and open it to invite

### 4. Install Dependencies
```bash
cd security-bot
npm install
```

### 5. Deploy Commands
```bash
node deploy-commands.js
```

### 6. Start Bot
```bash
npm start
```

## 📁 File Structure

```
security-bot/
├── index.js                    # Main bot file
├── package.json
├── deploy-commands.js          # Deploy slash commands
├── .env                        # Environment variables
├── commands/
│   ├── status.js              # Security status report
│   ├── alerts.js              # View active alerts
│   ├── members.js             # Member activity
│   └── bans.js                # Ban list
├── events/
│   ├── ready.js               # Bot startup
│   ├── guildMemberAdd.js      # Track member joins
│   ├── guildMemberRemove.js   # Track member leaves
│   └── guildBanAdd.js         # Track bans
├── utils/
│   └── securityMonitor.js     # Security monitoring class
└── data/
    ├── security-log.json      # Security event logs
    └── alerts.json            # Active alerts
```

## 🔐 Security Features

1. **Owner-Only Access** - Only the specified owner can use commands
2. **Event Logging** - All member and ban events are logged
3. **Alert System** - Suspicious activities generate alerts
4. **New Account Detection** - Flags accounts less than 1 day old
5. **Activity Analysis** - Detects suspicious join/leave patterns
6. **Threat Level Assessment** - Dynamically determines server threat level

## ⚡ Threat Level Calculation

- 🟢 **LOW**: 0 alerts, normal activity
- 🟡 **MEDIUM**: 1-5 alerts or increased activity
- 🟠 **HIGH**: 2+ high-severity alerts
- 🔴 **CRITICAL**: Any critical-severity alerts

## 🆘 Troubleshooting

### Bot won't start
- Check if `SECURITY_BOT_TOKEN` is valid
- Verify bot has correct intents enabled in Developer Portal
- Check token hasn't been regenerated

### Commands not appearing
- Run `node deploy-commands.js`
- Wait 1-2 minutes for Discord to sync
- Try `/` to refresh command list

### "Only bot owner can use commands"
- Verify `OWNER_ID` matches your Discord ID
- Check `/status` from a different account to test

### Missing permissions
- Ensure bot has "View Audit Log" permission
- Give bot role high enough to see all members
- Re-invite bot with correct permissions

## 📊 Data Storage

All security data is stored in JSON files in `data/`:
- `security-log.json` - Event history (last 100 per type)
- `alerts.json` - Active alerts (last 50)

Data persists between bot restarts.

---

**Important**: This is a separate bot from your main DCBot. Both bots can run simultaneously.
