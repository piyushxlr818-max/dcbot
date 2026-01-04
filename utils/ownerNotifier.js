const { EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

class OwnerNotifier {
  constructor() {
    this.lastNotification = 0;
    this.notificationInterval = parseInt(process.env.OWNER_UPDATE_INTERVAL) || 300000; // 5 minutes
  }

  /**
   * Send status update to owner
   */
  async sendStatusUpdate(client, botName = 'Main Bot') {
    const ownerId = process.env.OWNER_ID;
    if (!ownerId) return;

    try {
      const owner = await client.users.fetch(ownerId);
      if (!owner) return;

      const uptime = client.uptime;
      const uptimeHours = Math.floor(uptime / 3600000);
      const uptimeMinutes = Math.floor((uptime % 3600000) / 60000);
      const uptimeSeconds = Math.floor((uptime % 60000) / 1000);

      const guilds = client.guilds.cache.size;
      const users = client.users.cache.size;
      const memory = Math.round(process.memoryUsage().heapUsed / 1024 / 1024);

      const embed = new EmbedBuilder()
        .setColor('#0099ff')
        .setTitle(`📊 ${botName} Status Update`)
        .setThumbnail(client.user.avatarURL())
        .addFields(
          { name: '🤖 Bot', value: client.user.tag, inline: true },
          { name: '⏱️ Uptime', value: `${uptimeHours}h ${uptimeMinutes}m ${uptimeSeconds}s`, inline: true },
          { name: '📊 Guilds', value: guilds.toString(), inline: true },
          { name: '👥 Users', value: users.toString(), inline: true },
          { name: '💾 Memory', value: `${memory}MB`, inline: true },
          { name: '⚡ Status', value: '🟢 ONLINE', inline: true }
        )
        .setTimestamp()
        .setFooter({ text: `${botName} | Auto-Update`, iconURL: client.user.avatarURL() });

      await owner.send({ embeds: [embed] });
      console.log(`✓ Sent ${botName} status update to owner`);
    } catch (error) {
      console.error(`Error sending update to owner:`, error.message);
    }
  }

  /**
   * Send security alert to owner
   */
  async sendSecurityAlert(client, alertType, details) {
    const ownerId = process.env.OWNER_ID;
    if (!ownerId) return;

    try {
      const owner = await client.users.fetch(ownerId);
      if (!owner) return;

      const alertEmojis = {
        'critical': '🔴',
        'high': '🟠',
        'medium': '🟡',
        'low': '🔵'
      };

      const embed = new EmbedBuilder()
        .setColor(
          alertType === 'critical' ? '#FF0000' :
          alertType === 'high' ? '#FFA500' :
          alertType === 'medium' ? '#FFFF00' :
          '#0099ff'
        )
        .setTitle(`${alertEmojis[alertType]} Security Alert`)
        .addFields(
          { name: 'Alert Type', value: alertType.toUpperCase(), inline: true },
          { name: 'Bot', value: client.user.tag, inline: true },
          { name: 'Details', value: details, inline: false }
        )
        .setTimestamp()
        .setFooter({ text: 'Security Bot | Alert Notification', iconURL: client.user.avatarURL() });

      await owner.send({ embeds: [embed] });
      console.log(`✓ Sent security alert to owner`);
    } catch (error) {
      console.error(`Error sending alert to owner:`, error.message);
    }
  }

  /**
   * Send detailed security report to owner
   */
  async sendSecurityReport(client, reportData) {
    const ownerId = process.env.OWNER_ID;
    if (!ownerId) return;

    try {
      const owner = await client.users.fetch(ownerId);
      if (!owner) return;

      const threatEmoji = {
        critical: '🔴',
        high: '🟠',
        medium: '🟡',
        low: '🟢'
      };

      const embed = new EmbedBuilder()
        .setColor(
          reportData.threatLevel === 'critical' ? '#FF0000' :
          reportData.threatLevel === 'high' ? '#FFA500' :
          reportData.threatLevel === 'medium' ? '#FFFF00' :
          '#00FF00'
        )
        .setTitle('🛡️ Security Report')
        .addFields(
          { name: `${threatEmoji[reportData.threatLevel]} Threat Level`, value: reportData.threatLevel.toUpperCase(), inline: true },
          { name: '🚨 Active Alerts', value: reportData.activeAlerts.toString(), inline: true },
          { name: '👥 Member Changes', value: `Joins: ${reportData.memberJoins} | Leaves: ${reportData.memberLeaves}`, inline: false },
          { name: '🚫 Bans', value: reportData.bans.toString(), inline: true },
          { name: '💾 Memory', value: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`, inline: true }
        );

      if (reportData.recentAlerts && reportData.recentAlerts.length > 0) {
        const alertText = reportData.recentAlerts
          .slice(0, 3)
          .map(a => `• [${a.severity.toUpperCase()}] ${a.title}`)
          .join('\n');
        embed.addFields(
          { name: '⚠️ Recent Alerts', value: alertText, inline: false }
        );
      }

      embed.setTimestamp();
      embed.setFooter({ text: 'Security Bot | Automatic Report', iconURL: client.user.avatarURL() });

      await owner.send({ embeds: [embed] });
      console.log(`✓ Sent security report to owner`);
    } catch (error) {
      console.error(`Error sending report to owner:`, error.message);
    }
  }
}

module.exports = new OwnerNotifier();
