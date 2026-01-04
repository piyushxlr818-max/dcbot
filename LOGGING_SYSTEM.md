# Discord Bot Logging System

## Overview
The logging system tracks and stores all voice channel activity, chat messages, and channel modifications.

## Features

### 1. Voice Logs (`/voicelog`)
Tracks all voice channel activities:
- **User joins voice channel**
- **User leaves voice channel**
- **User switches channels**
- **User mutes/unmutes**
- **User deafens/undeafens**

#### Command Usage
```
/voicelog [limit] [user]
```

**Options:**
- `limit` (optional): Number of logs to display (1-50, default: 10)
- `user` (optional): Filter logs by specific user

**Example:**
```
/voicelog limit:20
/voicelog user:@JohnDoe
```

---

### 2. Chat Logs (`/chatlog`)
Records all chat messages sent in the server:
- Message content (limited to 500 characters)
- Attachments info
- Mentions
- User and channel information
- Edit timestamps
- Reaction counts

#### Command Usage
```
/chatlog [limit] [channel] [user]
```

**Options:**
- `limit` (optional): Number of logs to display (1-50, default: 10)
- `channel` (optional): Filter logs by specific channel
- `user` (optional): Filter logs by specific user

**Example:**
```
/chatlog limit:25
/chatlog channel:#general user:@JohnDoe
```

---

### 3. Channel Logs (`/channellog`)
Tracks all channel-related activities:
- **Channel created**
- **Channel deleted**
- **Channel updated** (name, topic, NSFW status, position)

#### Command Usage
```
/channellog [limit] [action]
```

**Options:**
- `limit` (optional): Number of logs to display (1-50, default: 10)
- `action` (optional): Filter by action type
  - `CREATED`: Channel creation events
  - `DELETED`: Channel deletion events
  - `UPDATED`: Channel modification events

**Example:**
```
/channellog limit:15 action:CREATED
```

---

### 4. All Logs Summary (`/alllogs`)
Provides comprehensive statistics and management of all logs:
- Total log count
- Individual category counts
- Action breakdowns
- Top chat users
- Log clearing (admin only)

#### Command Usage
```
/alllogs [action]
```

**Options:**
- `action` (optional):
  - `summary`: View detailed statistics (default)
  - `clear`: Clear all logs (admin only)

**Example:**
```
/alllogs
/alllogs action:clear
```

---

## Data Storage

### Log File Location
All logs are stored in `data/logs.json` with the following structure:

```json
{
  "voiceLogs": [
    {
      "timestamp": "2026-01-03T10:30:00.000Z",
      "guildId": "123456789",
      "userId": "987654321",
      "username": "JohnDoe",
      "action": "JOINED",
      "newChannel": "General",
      "newChannelId": "111222333",
      "oldChannel": "None",
      "oldMuted": false,
      "newMuted": false,
      "oldDeafened": false,
      "newDeafened": false
    }
  ],
  "chatLogs": [
    {
      "timestamp": "2026-01-03T10:31:00.000Z",
      "guildId": "123456789",
      "channelId": "444555666",
      "channelName": "general",
      "userId": "987654321",
      "username": "JohnDoe",
      "userTag": "JohnDoe#1234",
      "content": "Hello everyone!",
      "messageId": "777888999",
      "attachments": [],
      "mentions": [],
      "edited": null,
      "reaction_count": 0
    }
  ],
  "channelLogs": [
    {
      "timestamp": "2026-01-03T10:32:00.000Z",
      "action": "CREATED",
      "guildId": "123456789",
      "channelId": "101112131",
      "channelName": "announcements",
      "channelType": "GUILD_TEXT",
      "parent": "Admin",
      "topic": "Server announcements",
      "nsfw": false,
      "position": 5
    }
  ],
  "maxLogsPerCategory": 1000
}
```

---

## Configuration

### Maximum Logs Storage
Default: 1000 logs per category

To change this limit, edit `data/logs.json`:
```json
"maxLogsPerCategory": 5000
```

---

### 5. Automatic Log Delivery
Logs can be automatically delivered to you without running commands.

#### Setup
Use the `/setautologs` command to configure automatic delivery:

```
/setautologs enabled:true recipient:@YourName events:voice,chat,channel
```

**Options:**
- `enabled` (optional): Enable or disable automatic logs (true/false)
- `recipient` (optional): User to receive DMs
- `events` (optional): Comma-separated list: `voice`, `chat`, `channel`
- `dm` (optional): Send as DM (true) or to a configured channel (false)

**Example:**
```
/setautologs enabled:true recipient:@Admin events:voice,chat,channel dm:true
```

#### Environment Variables (Alternative)
You can also configure auto logs via environment variables in `.env`:

```env
# Enable automatic log delivery
AUTO_LOG_DELIVERY=true

# Who to send DMs to (Discord user ID) - overridden by /setautologs recipient
AUTO_LOG_RECIPIENT=894832793996124210

# Which events to track (comma-separated)
AUTO_LOG_EVENTS=voice,chat,channel

# (Optional) Send to channel instead - requires the recipient or dm mode
AUTO_LOG_CHANNEL_ID=1234567890
```

#### Configuration File
Auto logs can also be configured in `data/logging-config.json`:

```json
{
  "autoDelivery": {
    "enabled": true,
    "recipientId": "894832793996124210",
    "channelId": null,
    "dm": true,
    "events": {
      "voice": true,
      "chat": true,
      "channel": true
    }
  }
}
```

**Note:** Command line `/setautologs` overrides configuration file settings.

---

### Voice Events (`events/voiceLogs.js`)
- Voice state updates (joins, leaves, switches)
- Mute/unmute actions
- Deafen/undeafen actions

### Chat Events (`events/chatLogs.js`)
- Message creation (excludes bot messages)
- Captures content, attachments, mentions, and metadata

### Channel Events (`events/channelLogs.js`)
- Channel creation
- Channel deletion
- Channel updates (name, topic, NSFW status, position)

---

## Automatic Log Delivery (New)

You can configure the bot to automatically deliver logs to a user (DM) or a specific channel when events occur.

- Configuration file: `data/logging-config.json` (persistent)
- Environment variables (fallback / quick toggle):
  - `AUTO_LOG_DELIVERY` set to `true` to enable
  - `AUTO_LOG_RECIPIENT` for a user ID to DM
  - `AUTO_LOG_CHANNEL_ID` to send logs to a channel instead
  - `AUTO_LOG_EVENTS` comma separated list (e.g. `voice,chat,channel`)

You can also configure via the slash command:

- `/setautologs enabled:<true|false> recipient:<user> events:<voice,chat,channel> dm:<true|false>`

Examples:
```
/setautologs enabled:true recipient:@Owner events:voice,chat dm:true
``` 
This will DM the owner every time a voice or chat event is recorded.

Security note: make sure the recipient ID is trusted and that automatic DMs are acceptable (sensitive content may be included in chat logs).

## Permissions

### Required Permissions
- `READ_MESSAGE_HISTORY` - To capture messages
- `VIEW_CHANNEL` - To access voice and text channels
- `VIEW_AUDIT_LOG` - Recommended for channel moderation

### Admin-Only Features
- `/alllogs action:clear` - Only administrators can clear all logs

---

## Security Notes

1. **Bot Messages Excluded**: Chat logs do not record messages from bots
2. **Content Limiting**: Chat message content is limited to 500 characters
3. **Automatic Cleanup**: Old logs are automatically removed when exceeding the maximum (1000 per category)
4. **Admin Protection**: Only admins can clear logs

---

## Troubleshooting

### Logs Not Recording
1. Ensure the bot has necessary permissions
2. Check that event files are loaded (check console on startup)
3. Verify `data/logs.json` file exists and is writable

### Slow Commands
- Large number of logs may affect command response time
- Reduce `maxLogsPerCategory` in `data/logs.json` if needed

### Missing Data
- Chat logs exclude bot messages by design
- Voice logs only record actual state changes

---

## Commands Summary

| Command | Purpose | Admin Only |
|---------|---------|-----------|
| `/voicelog` | View voice channel activity | No |
| `/chatlog` | View chat message history | No |
| `/channellog` | View channel modifications | No |
| `/alllogs` | View log statistics | No* |
| `/alllogs clear` | Clear all logs | Yes |

*Admin required only for the clear action.
