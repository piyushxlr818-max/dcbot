# 📋 Member Activity & Join/Leave Logs

## 🆕 New Commands Available

Your Security Bot now has **4 new commands** to view all join/leave logs:

### 1️⃣ `/joinlogs` - View Member Join Logs
**Description**: Display all member join events

**Usage**:
```
/joinlogs limit:10
```

**Options**:
- `limit` (1-100) - How many recent joins to show (default: 10)

**Shows**:
- ✅ Member username/tag
- ✅ Account creation date
- ✅ Join timestamp
- ✅ Total join count

**Example Output**:
```
📥 Member Join Logs (5/500)
━━━━━━━━━━━━━━━━━━━━━━━━━
1. piyushxlr#1234 (2026-01-01)
   └─ Time: 1/3/2026, 9:45:30 PM

2. User#5678 (2026-01-02)
   └─ Time: 1/3/2026, 10:15:22 PM
```

---

### 2️⃣ `/leavelogs` - View Member Leave Logs
**Description**: Display all member leave/departure events

**Usage**:
```
/leavelogs limit:20
```

**Options**:
- `limit` (1-100) - How many recent leaves to show (default: 10)

**Shows**:
- ✅ Member username/tag
- ✅ Roles they had
- ✅ Leave timestamp
- ✅ Total leave count

**Example Output**:
```
📤 Member Leave Logs (3/150)
━━━━━━━━━━━━━━━━━━━━━━━━━
1. User#9012
   ├─ Time: 1/3/2026, 8:30:15 PM
   └─ Roles: Member, VIP, Moderator

2. User#3456
   ├─ Time: 1/2/2026, 11:45:00 PM
   └─ Roles: Member
```

---

### 3️⃣ `/activityreport` - Comprehensive Activity Report
**Description**: Get detailed member activity statistics and trends

**Usage**:
```
/activityreport
```

**Shows**:
- 📈 Joins in last hour/day/week
- 📉 Leaves in last hour/day/week
- 🚫 Bans in last day/week
- 📊 Net member change
- 🔄 Last 3 joins
- 🔄 Last 3 leaves

**Example Output**:
```
📊 Member Activity Report
━━━━━━━━━━━━━━━━━━━━━━━━━

📥 JOINS
Last Hour: 2
Last Day: 15
Last Week: 87
Total: 500

📤 LEAVES
Last Hour: 1
Last Day: 5
Last Week: 20
Total: 150

🚫 BANS
Last Day: 2
Last Week: 8
Total: 35

📈 NET CHANGE
Last Hour: 📈 +1
Last Day: 📈 +10
Last Week: 📈 +67

Last 3 Joins: [list shown]
Last 3 Leaves: [list shown]
```

---

### 4️⃣ `/exportlogs` - Export All Logs as File
**Description**: Export complete member activity logs as a text file

**Usage**:
```
/exportlogs
```

**Returns**:
- 📄 Complete text file with all logs
- 📊 Summary statistics
- 📥 All join records
- 📤 All leave records
- 🚫 All ban records

**File Format**:
```
═══════════════════════════════════════════════════════
           MEMBER ACTIVITY LOG EXPORT
           Generated: 1/3/2026, 9:50:00 PM
═══════════════════════════════════════════════════════

📊 SUMMARY
─────────────────────────────────────────────────────
Total Member Joins: 500
Total Member Leaves: 150
Total Bans: 35
Net Change: 350

📥 MEMBER JOINS
─────────────────────────────────────────────────────
1. piyushxlr#1234 (ID: 894832793996124210)
   Time: 1/3/2026, 9:45:30 PM
   Account Created: 1/1/2026, 3:20:15 PM

[... all records listed ...]
```

---

## 📊 Data Storage

All logs are automatically stored in:
```
D:\dcbot\security-bot\data\security-log.json
```

Structure:
```json
{
  "memberJoins": [
    {
      "userId": "12345...",
      "memberTag": "username#1234",
      "timestamp": "2026-01-03T21:45:30.000Z",
      "guildId": "...",
      "createdAt": "2026-01-01T...",
      "guild": "Server Name"
    }
  ],
  "memberLeaves": [
    {
      "userId": "...",
      "memberTag": "...",
      "timestamp": "...",
      "guild": "...",
      "roles": "Role1, Role2, Role3"
    }
  ],
  "bans": [
    {
      "userId": "...",
      "userTag": "...",
      "timestamp": "...",
      "guild": "...",
      "reason": "Ban reason"
    }
  ]
}
```

---

## 🔍 What's Tracked Automatically

### Member Joins:
- ✅ User ID & Username
- ✅ Exact join timestamp
- ✅ Account creation date (detects new accounts)
- ✅ Guild name
- ✅ All stored permanently

### Member Leaves:
- ✅ User ID & Username
- ✅ Exact leave timestamp
- ✅ All roles they had
- ✅ Guild name
- ✅ All stored permanently

### Ban Events:
- ✅ User ID & Username
- ✅ Ban timestamp
- ✅ Ban reason (if provided)
- ✅ Guild name
- ✅ All stored permanently

---

## 💾 Log Retention

- **Current**: Stores up to **100 records per category** (rotating)
- **File Backup**: `/data/security-log.json` persists across restarts
- **Complete Export**: Use `/exportlogs` to download full history

---

## 🔐 Access Control

**All commands are owner-only!**
- ✅ Only bot owner can view logs
- ✅ Secure file downloads
- ✅ Ephemeral messages (hidden from others)

---

## 📈 Use Cases

### Server Management:
- Track member growth trends
- Identify spam/raid patterns
- Monitor peak join times

### Security:
- Detect mass joins/leaves
- Review member turnover
- Investigate ban patterns

### Analytics:
- Member retention rates
- Growth statistics
- Activity patterns

---

## 🆘 Example Commands to Run

```bash
# View last 10 joins
/joinlogs limit:10

# View last 25 leaves
/leavelogs limit:25

# Get full activity report
/activityreport

# Download all logs as file
/exportlogs
```

---

## 📍 Integration with Other Features

These commands work alongside:
- ✅ Automatic member tracking events
- ✅ 5-minute owner DM updates
- ✅ Security alert system
- ✅ Channel status updates
- ✅ Real-time monitoring

---

**Last Updated**: January 3, 2026  
**Commands**: 4 new logging commands  
**Status**: All commands deployed and active ✅
