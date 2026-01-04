const { EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

class SecurityOwnerNotifier {
  constructor() {
    this.lastNotification = 0;
    this.notificationInterval = parseInt(process.env.OWNER_UPDATE_INTERVAL) || 300000; // 5 minutes
  }

  /**
   * Send security report to owner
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

      const color =
        reportData.threatLevel === 'critical' ? '#FF0000' :
        reportData.threatLevel === 'high' ? '#FFA500' :
        reportData.threatLevel === 'medium' ? '#FFFF00' :
        '#00FF00';

      const embed = new EmbedBuilder()
        .setColor(color)
        .setTitle('🛡️ Security Status Update')
        .setThumbnail(client.user.avatarURL())
        .addFields(
          { name: '🤖 Bot', value: client.user.tag, inline: true },
          { name: `${threatEmoji[reportData.threatLevel]} Threat Level`, value: reportData.threatLevel.toUpperCase(), inline: true },
          { name: '🚨 Active Alerts', value: reportData.activeAlerts.toString(), inline: true },
          { name: '👥 Member Activity (Last Hour)', value: `📥 Joins: ${reportData.memberJoins}\n📤 Leaves: ${reportData.memberLeaves}`, inline: true },
          { name: '🚫 Total Bans', value: reportData.bans.toString(), inline: true },
          { name: '💾 Memory Usage', value: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB / 500MB`, inline: true }
        );

      if (reportData.recentAlerts && reportData.recentAlerts.length > 0) {
        const alertText = reportData.recentAlerts
          .slice(0, 3)
          .map(a => `• **[${a.severity.toUpperCase()}]** ${a.title}\n  └─ ${a.description}`)
          .join('\n');
        embed.addFields(
          { name: '⚠️ Recent Alerts', value: alertText, inline: false }
        );
      } else {
        embed.addFields(
          { name: '✅ Status', value: 'No active alerts', inline: false }
        );
      }

      embed.setTimestamp();
      embed.setFooter({ text: 'Security Bot | 5-Min Auto-Update', iconURL: client.user.avatarURL() });

      await owner.send({ embeds: [embed] });
      console.log(`✓ Sent security update to owner (${reportData.activeAlerts} alerts)`);
    } catch (error) {
      console.error(`Error sending security update to owner:`, error.message);
    }
  }

  /**
   * Send critical alert immediately to owner
   */
  async sendCriticalAlert(client, title, description) {
    const ownerId = process.env.OWNER_ID;
    if (!ownerId) return;

    try {
      const owner = await client.users.fetch(ownerId);
      if (!owner) return;

      const embed = new EmbedBuilder()
        .setColor('#FF0000')
        .setTitle('🔴 CRITICAL SECURITY ALERT')
        .setThumbnail(client.user.avatarURL())
        .addFields(
          { name: '🚨 Alert', value: title, inline: false },
          { name: '📝 Details', value: description, inline: false },
          { name: '⏰ Time', value: new Date().toLocaleString(), inline: false }
        )
        .setTimestamp()
        .setFooter({ text: 'Security Bot | Immediate Alert', iconURL: client.user.avatarURL() });

      await owner.send({ embeds: [embed] });
      console.log(`✓ Sent CRITICAL alert to owner`);
    } catch (error) {
      console.error(`Error sending critical alert:`, error.message);
    }
  }
}

module.exports = new SecurityOwnerNotifier();
