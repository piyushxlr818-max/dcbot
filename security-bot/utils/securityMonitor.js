const fs = require('fs');
const path = require('path');

class SecurityMonitor {
  constructor() {
    this.dataPath = path.join(__dirname, '../data/security-log.json');
    this.alertsPath = path.join(__dirname, '../data/alerts.json');
    this.initializeFiles();
  }

  initializeFiles() {
    if (!fs.existsSync(this.dataPath)) {
      fs.writeFileSync(this.dataPath, JSON.stringify({
        memberJoins: [],
        memberLeaves: [],
        roleChanges: [],
        channelChanges: [],
        bans: [],
        warnings: [],
      }, null, 2));
    }

    if (!fs.existsSync(this.alertsPath)) {
      fs.writeFileSync(this.alertsPath, JSON.stringify([], null, 2));
    }
  }

  /**
   * Log security event
   */
  logEvent(eventType, data) {
    const logs = JSON.parse(fs.readFileSync(this.dataPath, 'utf8'));
    const timestamp = new Date().toISOString();

    const eventEntry = {
      timestamp,
      ...data
    };

    if (logs[eventType]) {
      logs[eventType].push(eventEntry);
      // Keep only last 100 entries per type
      if (logs[eventType].length > 100) {
        logs[eventType] = logs[eventType].slice(-100);
      }
    }

    fs.writeFileSync(this.dataPath, JSON.stringify(logs, null, 2));
    return eventEntry;
  }

  /**
   * Create security alert
   */
  addAlert(severity, title, description, guild) {
    const alerts = JSON.parse(fs.readFileSync(this.alertsPath, 'utf8'));
    const alert = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      severity, // critical, high, medium, low
      title,
      description,
      guildId: guild?.id,
      guildName: guild?.name,
      resolved: false
    };

    alerts.push(alert);
    // Keep last 50 alerts
    if (alerts.length > 50) {
      alerts.shift();
    }

    fs.writeFileSync(this.alertsPath, JSON.stringify(alerts, null, 2));
    return alert;
  }

  /**
   * Get security overview
   */
  getSecurityOverview(guild) {
    const logs = JSON.parse(fs.readFileSync(this.dataPath, 'utf8'));
    const alerts = JSON.parse(fs.readFileSync(this.alertsPath, 'utf8'));
    const guildAlerts = alerts.filter(a => a.guildId === guild?.id && !a.resolved);

    return {
      guild: guild?.name,
      stats: {
        totalMembers: guild?.memberCount || 0,
        totalRoles: guild?.roles.cache.size || 0,
        totalChannels: guild?.channels.cache.size || 0,
        recentBans: logs.bans.slice(-10).length,
        activeAlerts: guildAlerts.length,
      },
      alerts: guildAlerts,
      recentEvents: {
        memberJoins: logs.memberJoins.slice(-5),
        memberLeaves: logs.memberLeaves.slice(-5),
        roleChanges: logs.roleChanges.slice(-5),
        bans: logs.bans.slice(-5),
      }
    };
  }

  /**
   * Get threat level (low, medium, high, critical)
   */
  getThreatLevel(guild) {
    const alerts = JSON.parse(fs.readFileSync(this.alertsPath, 'utf8'));
    const guildAlerts = alerts.filter(a => a.guildId === guild?.id && !a.resolved);

    const criticalCount = guildAlerts.filter(a => a.severity === 'critical').length;
    const highCount = guildAlerts.filter(a => a.severity === 'high').length;

    if (criticalCount > 0) return 'critical';
    if (highCount > 2) return 'high';
    if (guildAlerts.length > 5) return 'medium';
    return 'low';
  }

  /**
   * Analyze member activity
   */
  analyzeMemberActivity(guild) {
    const logs = JSON.parse(fs.readFileSync(this.dataPath, 'utf8'));
    const now = Date.now();
    const oneHourAgo = now - (60 * 60 * 1000);

    const recentJoins = logs.memberJoins.filter(j => 
      new Date(j.timestamp).getTime() > oneHourAgo
    ).length;

    const recentLeaves = logs.memberLeaves.filter(l => 
      new Date(l.timestamp).getTime() > oneHourAgo
    ).length;

    return {
      joinsLastHour: recentJoins,
      leavesLastHour: recentLeaves,
      suspicious: recentJoins > 10 || recentLeaves > 5
    };
  }

  /**
   * Get formatted security report
   */
  getFormattedReport(guild) {
    const overview = this.getSecurityOverview(guild);
    const threatLevel = this.getThreatLevel(guild);
    const activity = this.analyzeMemberActivity(guild);

    const threatEmoji = {
      critical: '🔴',
      high: '🟠',
      medium: '🟡',
      low: '🟢'
    };

    let report = `
╔═══════════════════════════════════╗
║  🛡️  SECURITY STATUS REPORT  🛡️   ║
╚═══════════════════════════════════╝

**Server:** ${overview.guild}
**Threat Level:** ${threatEmoji[threatLevel]} ${threatLevel.toUpperCase()}

📊 **Server Statistics:**
├─ Members: ${overview.stats.totalMembers}
├─ Roles: ${overview.stats.totalRoles}
├─ Channels: ${overview.stats.totalChannels}
├─ Recent Bans: ${overview.stats.recentBans}
└─ Active Alerts: ${overview.stats.activeAlerts}

🔔 **Activity (Last Hour):**
├─ New Joins: ${activity.joinsLastHour}
├─ Members Left: ${activity.leavesLastHour}
${activity.suspicious ? '└─ ⚠️ SUSPICIOUS ACTIVITY DETECTED' : '└─ ✅ Normal activity'}

${overview.alerts.length > 0 ? `
⚠️ **Active Alerts:**
${overview.alerts.slice(0, 5).map(a => `├─ [${a.severity.toUpperCase()}] ${a.title}`).join('\n')}
${overview.alerts.length > 5 ? `└─ ...and ${overview.alerts.length - 5} more` : ''}
` : '✅ No active alerts'}
`;

    return report;
  }
}

module.exports = new SecurityMonitor();
