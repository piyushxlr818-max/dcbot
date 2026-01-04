const { EmbedBuilder } = require('discord.js');
const securityManager = require('../utils/security');

let lastStatusUpdate = 0;
const UPDATE_INTERVAL = parseInt(process.env.STATUS_UPDATE_INTERVAL) || 300000; // 5 minutes

module.exports = {
  name: 'ready',
  once: false,
  async execute(client) {
    if (!process.env.ENABLE_STATUS_UPDATES || process.env.ENABLE_STATUS_UPDATES !== 'true') return;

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

        // Get bot stats
        const guilds = client.guilds.cache.size;
        const users = client.users.cache.size;
        const uptimeMinutes = Math.floor(client.uptime / 60000);
        const uptimeHours = Math.floor(uptimeMinutes / 60);

        // Create status embed
        const statusEmbed = new EmbedBuilder()
          .setColor('#00FF00')
          .setTitle('✅ Main Bot Status')
          .setThumbnail(client.user.avatarURL())
          .addFields(
            { name: '🤖 Bot', value: client.user.tag, inline: true },
            { name: '📊 Guilds', value: guilds.toString(), inline: true },
            { name: '👥 Users', value: users.toString(), inline: true },
            { name: '⏱️ Uptime', value: `${uptimeHours}h ${uptimeMinutes % 60}m`, inline: true },
            { name: '💾 Memory', value: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`, inline: true },
            { name: '⚡ Status', value: '🟢 ONLINE', inline: true }
          )
          .setFooter({ text: 'Main Bot | Real-time Status', iconURL: client.user.avatarURL() })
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
        console.log(`✓ Updated main bot status in #${statusChannel.name}`);

      } catch (error) {
        console.error('Error updating status:', error);
      }
    }, UPDATE_INTERVAL);
  }
};
