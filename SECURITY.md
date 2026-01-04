# Discord Bot Security Enhancements

## 🔐 Security Features Added

### 1. **Environment Variable Validation**
- Validates all required environment variables on startup
- Prevents bot from running with incomplete configuration
- Clear error messages for missing variables

### 2. **Rate Limiting**
- Limits command usage per user (default: 10 requests per 60 seconds)
- Prevents spam and abuse
- Configurable via `.env`:
  ```
  RATE_LIMIT_ENABLED=true
  RATE_LIMIT_REQUESTS=10
  RATE_LIMIT_WINDOW_MS=60000
  ```

### 3. **Command Cooldowns**
- Prevents users from spamming the same command
- Default: 3 seconds between commands
- Per-user, per-command tracking
- Configurable via: `COMMAND_COOLDOWN_MS=3000`

### 4. **Permission & Role Validation**
- `hasPermission()` - Check Discord permissions
- `hasRole()` - Verify user has required role
- Owner bypass for all checks
- Available in `utils/security.js`

### 5. **Input Sanitization**
- Removes dangerous characters from user input
- Prevents mention abuse (@everyone, @here)
- Limits input length (max 2000 chars)
- Strips HTML/XML tags

### 6. **Suspicious Activity Detection**
- Monitors command usage patterns
- Flags excessive command spam (20+ in 5 min = critical)
- Tracks activity by user ID
- Automatic reset after 5 minutes
- Severity levels: low, medium, high, critical

### 7. **DM Protection**
- Optional DM blocking from non-trusted users
- Owner can still send DMs
- Logged for audit
- Toggle via: `ENABLE_DM_BLOCK=true`

### 8. **Invite Link Filtering**
- Automatically detects and removes Discord invite links
- Sends warning message to user
- Logs all detected attempts
- Toggle via: `ENABLE_INVITE_FILTER=true`

### 9. **Mention Spam Protection**
- Detects excessive mentions in single message (default: 5+)
- Auto-deletes spam messages
- Sends warning
- Toggle via: `ENABLE_MENTION_SPAM_PROTECT=true`

### 10. **Security Event Logging**
- Logs suspicious activity:
  - Failed permission checks
  - Rate limit violations
  - DM attempts
  - Invite link detection
  - Mention spam
  - Client errors
- Searchable logs with timestamps
- Toggle via: `LOG_SECURITY_EVENTS=true`

### 11. **Command Logging**
- Logs all executed commands with user info
- Useful for audit trails
- Toggle via: `LOG_COMMANDS=true`

---

## 📋 Environment Variables Configuration

Create/Update your `.env` file with:

```env
# Required
DISCORD_TOKEN=your_token_here
CLIENT_ID=your_client_id_here

# Security Ownership
OWNER_ID=your_discord_id_here
ADMIN_ROLE_ID=your_admin_role_id_here
MOD_ROLE_ID=your_mod_role_id_here

# Rate Limiting
RATE_LIMIT_ENABLED=true
RATE_LIMIT_REQUESTS=10
RATE_LIMIT_WINDOW_MS=60000

# Command Settings
COMMAND_COOLDOWN_MS=3000
MAX_COMMAND_LENGTH=2000

# Logging
LOG_LEVEL=info
LOG_COMMANDS=true
LOG_SECURITY_EVENTS=true

# Feature Toggles
ENABLE_DM_BLOCK=true
ENABLE_MENTION_SPAM_PROTECT=true
ENABLE_INVITE_FILTER=true
```

---

## 🛡️ How to Use in Your Commands

### Check Permissions:
```javascript
const securityManager = require('../utils/security');

// In your command execute function
const hasPermission = securityManager.validateCommandPermissions(
  interaction,
  PermissionFlagsBits.Administrator,
  process.env.ADMIN_ROLE_ID
);

if (!hasPermission) {
  return interaction.reply({ 
    content: 'You do not have permission to use this command.', 
    ephemeral: true 
  });
}
```

### Sanitize Input:
```javascript
const userInput = interaction.options.getString('input');
const sanitized = securityManager.sanitizeInput(userInput);
```

### Log Security Events:
```javascript
securityManager.logSecurityEvent('CUSTOM_EVENT', interaction.user.id, {
  details: 'What happened'
});
```

---

## ⚠️ CRITICAL SECURITY ISSUES

### 1. **REGENERATE YOUR BOT TOKEN**
Your token was exposed in the `.env` file. Immediately:
1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Select your application
3. Go to "Bot" → "TOKEN" → "Regenerate"
4. Copy the new token
5. Update it in your `.env` file
6. Restart the bot

### 2. **Use `.gitignore`**
Ensure your `.env` file is in `.gitignore`:
```
.env
node_modules/
```

### 3. **Never Commit Secrets**
If you already committed the token:
```bash
# Remove from git history
git rm --cached .env
git commit -m "Remove .env file"
git push
```

---

## 🔄 Best Practices

1. **Regular Token Rotation**: Regenerate bot token every 3-6 months
2. **Role-Based Access**: Create specific roles for commands (ADMIN_ROLE_ID, MOD_ROLE_ID)
3. **Monitor Logs**: Regularly check security logs for suspicious patterns
4. **Update Dependencies**: Keep discord.js and other packages updated
5. **Limited Intents**: Only use necessary Discord intents (already optimized)
6. **Error Handling**: Never expose stack traces to users
7. **Rate Limiting**: Adjust limits based on your server size
8. **Backups**: Keep regular backups of your data files

---

## 📊 Security Levels

The bot now includes three security monitoring levels:

- **LOW**: Normal operations
- **MEDIUM**: Increased activity detected, commands still work
- **HIGH**: Significant spam/abuse detected, increased delays
- **CRITICAL**: Extreme activity, commands may be blocked

---

## 🆘 Troubleshooting

### Bot won't start:
- Check if DISCORD_TOKEN and CLIENT_ID are set in `.env`
- Check terminal for specific error message

### Commands being rate limited:
- Increase `RATE_LIMIT_REQUESTS` or `RATE_LIMIT_WINDOW_MS`
- Check if users have high command activity

### False positives on mention spam:
- Adjust the mention threshold (currently hardcoded to 5)
- Disable feature via `ENABLE_MENTION_SPAM_PROTECT=false`

---

## 📝 Audit Log Locations

- **Command logs**: Console output (if `LOG_COMMANDS=true`)
- **Security events**: Console output (if `LOG_SECURITY_EVENTS=true`)
- **File logs**: Check `events/security.js` for message content logs
- **Data files**: `data/security-config.json` stores security settings

---

**Last Updated**: January 3, 2026  
**Bot Version**: 1.0.0+Security
