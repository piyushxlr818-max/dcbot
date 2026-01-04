const fs = require('fs');
const path = require('path');

const logsPath = path.join(__dirname, '../data/logs.json');

function loadLogs() {
  if (fs.existsSync(logsPath)) {
    return JSON.parse(fs.readFileSync(logsPath, 'utf8'));
  }
  return { voiceLogs: [], chatLogs: [], channelLogs: [], maxLogsPerCategory: 1000 };
}

async function postLogsToChannel(client) {
  try {
    const logs = loadLogs();
    const voiceLogs = logs.voiceLogs || [];
    const chatLogs = logs.chatLogs || [];
    const channelLogs = logs.channelLogs || [];

    // Only post if there are logs
    if (voiceLogs.length === 0 && chatLogs.length === 0 && channelLogs.length === 0) {
      console.log('📭 No logs to post');
      return;
    }

    // Get the first guild
    const guild = client.guilds.cache.first();
    if (!guild) return;

    // Find #logs channel
    const logsChannel = guild.channels.cache.find(
      ch => ch.name === 'logs' && ch.type === 0 // GuildText
    );

    if (!logsChannel) {
      console.log('⚠️ #logs channel not found');
      return;
    }

    const { EmbedBuilder, ChannelType } = require('discord.js');
    let postedCount = 0;

    // Post voice logs
    if (voiceLogs.length > 0) {
      for (let i = 0; i < voiceLogs.length; i += 10) {
        const chunk = voiceLogs.slice(i, i + 10);
        const embed = new EmbedBuilder()
          .setTitle('🎙️ Voice Logs')
          .setColor('#0099ff')
          .setDescription(`Showing logs ${i + 1}-${Math.min(i + 10, voiceLogs.length)} of ${voiceLogs.length}`);

        chunk.forEach((log, idx) => {
          embed.addFields({
            name: `${i + idx + 1}. ${log.username}`,
            value: `**Action:** ${log.action}\n**From:** ${log.oldChannel || 'None'}\n**To:** ${log.newChannel || 'None'}\n**Time:** ${new Date(log.timestamp).toLocaleString()}`,
            inline: false
          });
        });

        embed.setTimestamp();
        await logsChannel.send({ embeds: [embed] }).catch(() => {});
        postedCount++;
      }
    }

    // Post chat logs
    if (chatLogs.length > 0) {
      for (let i = 0; i < chatLogs.length; i += 5) {
        const chunk = chatLogs.slice(i, i + 5);
        const embed = new EmbedBuilder()
          .setTitle('💬 Chat Logs')
          .setColor('#00AA00')
          .setDescription(`Showing logs ${i + 1}-${Math.min(i + 5, chatLogs.length)} of ${chatLogs.length}`);

        chunk.forEach((log, idx) => {
          const content = log.content && log.content.length > 100 ? log.content.substring(0, 100) + '...' : log.content || 'N/A';
          embed.addFields({
            name: `${i + idx + 1}. ${log.username} in #${log.channelName}`,
            value: `**Content:** ${content}\n**Time:** ${new Date(log.timestamp).toLocaleString()}`,
            inline: false
          });
        });

        embed.setTimestamp();
        await logsChannel.send({ embeds: [embed] }).catch(() => {});
        postedCount++;
      }
    }

    // Post channel logs
    if (channelLogs.length > 0) {
      for (let i = 0; i < channelLogs.length; i += 8) {
        const chunk = channelLogs.slice(i, i + 8);
        const embed = new EmbedBuilder()
          .setTitle('📋 Channel Logs')
          .setColor('#FFA500')
          .setDescription(`Showing logs ${i + 1}-${Math.min(i + 8, channelLogs.length)} of ${channelLogs.length}`);

        chunk.forEach((log, idx) => {
          embed.addFields({
            name: `${i + idx + 1}. #${log.channelName} - ${log.action}`,
            value: `**Details:** ${log.changes || log.topic || 'N/A'}\n**Time:** ${new Date(log.timestamp).toLocaleString()}`,
            inline: false
          });
        });

        embed.setTimestamp();
        await logsChannel.send({ embeds: [embed] }).catch(() => {});
        postedCount++;
      }
    }

    console.log(`✅ Posted ${postedCount} message(s) with all logs to #logs`);
  } catch (error) {
    console.error('Error posting logs:', error.message);
  }
}

module.exports = {
  name: 'ready',
  once: true,
  async execute(client) {
    console.log(`✓ Bot logged in as ${client.user.tag}`);
    console.log(`✓ Bot is online and ready to serve ${client.guilds.cache.size} server(s)`);
    
    // Set bot status - ONLINE with activity
    client.user.setPresence({
      activities: [{ name: 'your commands', type: 'LISTENING' }],
      status: 'online'
    });
    
    console.log('✓ Bot status set to ONLINE');

    // Auto-post logs to #logs channel
    if (process.env.AUTO_POST_LOGS === 'true') {
      console.log('📬 Auto-posting logs to #logs...');
      await postLogsToChannel(client);
    }
  },
};
