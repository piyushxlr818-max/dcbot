const { EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

let lastStatusUpdate = 0;
const UPDATE_INTERVAL = parseInt(process.env.STATUS_UPDATE_INTERVAL) || 300000; // 5 minutes

module.exports = {
  name: 'ready',
  once: false,
  async execute(client) {
    if (!process.env.ENABLE_STATUS_UPDATES || process.env.ENABLE_STATUS_UPDATES !== 'true') return;

    console.log('🛡️ Security Bot status updates enabled');

    // Update status every 5 minutes
    setInterval(async () => {
      try {
        // Find the status channel by name
        const statusChannel = client.channels.cache.find(
          ch => ch.name === process.env.STATUS_CHANNEL_ID && ch.isTextBased()
        );

        if (!statusChannel) {
          console.log(`⚠️ Status channel '${process.env.STATUS_CHANNEL_ID}' not found`);
          return;
        }

        // Get security stats
        const securityLogPath = path.join(__dirname, '../data/security-log.json');
        const alertsPath = path.join(__dirname, '../data/alerts.json');

        let memberJoins = 0;
        let memberLeaves = 0;
        let bans = 0;
        let activeAlerts = 0;

        if (fs.existsSync(securityLogPath)) {
          const logs = JSON.parse(fs.readFileSync(securityLogPath, 'utf8'));
          memberJoins = logs.memberJoins ? logs.memberJoins.length : 0;
          memberLeaves = logs.memberLeaves ? logs.memberLeaves.length : 0;
          bans = logs.bans ? logs.bans.length : 0;
        }

        if (fs.existsSync(alertsPath)) {
          const alerts = JSON.parse(fs.readFileSync(alertsPath, 'utf8'));
          activeAlerts = alerts.filter(a => !a.resolved).length;
        }

        const guilds = client.guilds.cache.size;
        const uptimeMinutes = Math.floor(client.uptime / 60000);
        const uptimeHours = Math.floor(uptimeMinutes / 60);

        // Determine threat level
        const threatEmoji = activeAlerts > 5 ? '🔴' : activeAlerts > 2 ? '🟠' : activeAlerts > 0 ? '🟡' : '🟢';
        const threatLevel = activeAlerts > 5 ? 'HIGH' : activeAlerts > 2 ? 'MEDIUM' : activeAlerts > 0 ? 'LOW' : 'SAFE';

        // Create status embed
        const statusEmbed = new EmbedBuilder()
          .setColor(activeAlerts > 5 ? '#FF0000' : activeAlerts > 2 ? '#FFA500' : activeAlerts > 0 ? '#FFFF00' : '#00FF00')
          .setTitle('🛡️ Security Bot Status')
          .setThumbnail(client.user.avatarURL())
          .addFields(
            { name: '🤖 Bot', value: client.user.tag, inline: true },
            { name: '📊 Guilds', value: guilds.toString(), inline: true },
            { name: '⏱️ Uptime', value: `${uptimeHours}h ${uptimeMinutes % 60}m`, inline: true },
            { name: '👥 Member Joins', value: memberJoins.toString(), inline: true },
            { name: '❌ Member Leaves', value: memberLeaves.toString(), inline: true },
            { name: '🚫 Bans', value: bans.toString(), inline: true },
            { name: `${threatEmoji} Threat Level`, value: threatLevel, inline: true },
            { name: '🚨 Active Alerts', value: activeAlerts.toString(), inline: true },
            { name: '💾 Memory', value: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`, inline: true }
          )
          .setFooter({ text: 'Security Bot | Real-time Monitoring', iconURL: client.user.avatarURL() })
          .setTimestamp();

        // Delete old messages and send new one
        const messages = await statusChannel.messages.fetch({ limit: 10 });
        const botMessages = messages.filter(m => m.author.id === client.user.id);
        
        for (const message of botMessages.values()) {
          try {
            await message.delete();
          } catch (e) {
            // Ignore if message already deleted
          }
        }

        await statusChannel.send({ embeds: [statusEmbed] });
        console.log(`✓ Updated security bot status in #${statusChannel.name}`);

      } catch (error) {
        console.error('Error updating security status:', error);
      }
    }, UPDATE_INTERVAL);
  }
};
