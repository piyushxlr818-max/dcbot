const { PermissionFlagsBits } = require('discord.js');

class SecurityManager {
  constructor() {
    this.commandCooldowns = new Map();
    this.userRateLimits = new Map();
    this.suspiciousActivity = new Map();
  }

  /**
   * Check if user has required permissions
   */
  hasPermission(member, requiredPermission) {
    if (!member) return false;
    if (process.env.OWNER_ID === member.user.id) return true;
    return member.permissions.has(requiredPermission);
  }

  /**
   * Check if user has required role
   */
  hasRole(member, roleId) {
    if (!member) return false;
    if (process.env.OWNER_ID === member.user.id) return true;
    return member.roles.cache.has(roleId);
  }

  /**
   * Validate command permissions
   */
  validateCommandPermissions(interaction, requiredPermission = null, requiredRole = null) {
    const member = interaction.guild?.members.cache.get(interaction.user.id);
    
    // Owner bypass
    if (interaction.user.id === process.env.OWNER_ID) return true;

    // Check permission
    if (requiredPermission && !this.hasPermission(member, requiredPermission)) {
      return false;
    }

    // Check role
    if (requiredRole && !this.hasRole(member, requiredRole)) {
      return false;
    }

    return true;
  }

  /**
   * Apply rate limiting to user
   */
  checkRateLimit(userId, limit = parseInt(process.env.RATE_LIMIT_REQUESTS) || 10, windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000) {
    const now = Date.now();
    
    if (!this.userRateLimits.has(userId)) {
      this.userRateLimits.set(userId, []);
    }

    const userRequests = this.userRateLimits.get(userId);
    const recentRequests = userRequests.filter(time => now - time < windowMs);

    if (recentRequests.length >= limit) {
      return { limited: true, retryAfter: Math.ceil((recentRequests[0] + windowMs - now) / 1000) };
    }

    recentRequests.push(now);
    this.userRateLimits.set(userId, recentRequests);
    return { limited: false };
  }

  /**
   * Check command cooldown
   */
  checkCooldown(userId, commandName, cooldownMs = parseInt(process.env.COMMAND_COOLDOWN_MS) || 3000) {
    const key = `${userId}-${commandName}`;
    const now = Date.now();

    if (this.commandCooldowns.has(key)) {
      const expirationTime = this.commandCooldowns.get(key) + cooldownMs;
      if (now < expirationTime) {
        return { onCooldown: true, retryAfter: Math.ceil((expirationTime - now) / 1000) };
      }
    }

    this.commandCooldowns.set(key, now);
    return { onCooldown: false };
  }

  /**
   * Sanitize user input
   */
  sanitizeInput(input, maxLength = parseInt(process.env.MAX_COMMAND_LENGTH) || 2000) {
    if (typeof input !== 'string') return '';
    
    return input
      .trim()
      .substring(0, maxLength)
      .replace(/[<>]/g, '') // Remove angle brackets to prevent mention/embed abuse
      .replace(/(@everyone|@here|@)/g, '@\u200b'); // Zero-width space in mentions
  }

  /**
   * Detect suspicious patterns
   */
  detectSuspiciousActivity(user, content) {
    const now = Date.now();
    const suspicionKey = user.id;

    if (!this.suspiciousActivity.has(suspicionKey)) {
      this.suspiciousActivity.set(suspicionKey, { count: 0, firstTime: now });
    }

    const activity = this.suspiciousActivity.get(suspicionKey);
    const timeSinceFirst = now - activity.firstTime;

    // Reset if older than 5 minutes
    if (timeSinceFirst > 300000) {
      this.suspiciousActivity.set(suspicionKey, { count: 1, firstTime: now });
      return { suspicious: false, severity: 0 };
    }

    // Check for rapid command spam
    activity.count++;

    if (activity.count > 20) {
      return { suspicious: true, severity: 'critical', reason: 'Excessive command usage' };
    } else if (activity.count > 10) {
      return { suspicious: true, severity: 'high', reason: 'High command frequency' };
    } else if (activity.count > 5) {
      return { suspicious: true, severity: 'medium', reason: 'Increased command activity' };
    }

    return { suspicious: false, severity: 0 };
  }

  /**
   * Block DMs from non-trusted users
   */
  shouldBlockDM(user) {
    if (process.env.ENABLE_DM_BLOCK !== 'true') return false;
    if (user.id === process.env.OWNER_ID) return false;
    return !user.bot;
  }

  /**
   * Check for invite links
   */
  containsInviteLink(content) {
    if (process.env.ENABLE_INVITE_FILTER !== 'true') return false;
    
    const inviteRegex = /(discord\.gg\/|discord\.com\/invite\/)[a-zA-Z0-9-]{2,32}/gi;
    return inviteRegex.test(content);
  }

  /**
   * Check for mention spam
   */
  checkMentionSpam(message, maxMentions = 5) {
    if (process.env.ENABLE_MENTION_SPAM_PROTECT !== 'true') return false;
    
    const mentions = message.mentions.users.size + (message.mentions.has(message.guild) ? 1 : 0);
    return mentions > maxMentions;
  }

  /**
   * Log security event
   */
  logSecurityEvent(type, userId, details) {
    if (process.env.LOG_SECURITY_EVENTS !== 'true') return;
    
    const timestamp = new Date().toISOString();
    console.log(`[SECURITY] ${timestamp} | Type: ${type} | User: ${userId} | Details:`, details);
  }
}

module.exports = new SecurityManager();
