const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const logsPath = path.join(__dirname, '../data/logs.json');

function loadLogs() {
  if (fs.existsSync(logsPath)) {
    return JSON.parse(fs.readFileSync(logsPath, 'utf8'));
  }
  return { voiceLogs: [], chatLogs: [], channelLogs: [], maxLogsPerCategory: 1000 };
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('alllogs')
    .setDescription('View statistics and summary of all logs')
    .addStringOption(option =>
      option
        .setName('action')
        .setDescription('View detailed logs for a category')
        .setChoices(
          { name: 'Clear All Logs', value: 'clear' },
          { name: 'Export Summary', value: 'summary' }
        )
        .setRequired(false)
    ),
  
  async execute(interaction) {
    const logs = loadLogs();
    const action = interaction.options.getString('action');

    if (action === 'clear') {
      // Only allow admins to clear logs
      if (!interaction.member.permissions.has('ADMINISTRATOR')) {
        const embed = new EmbedBuilder()
          .setColor('#FF0000')
          .setTitle('Permission Denied')
          .setDescription('Only administrators can clear logs');
        
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      logs.voiceLogs = [];
      logs.chatLogs = [];
      logs.channelLogs = [];
      fs.writeFileSync(logsPath, JSON.stringify(logs, null, 2));

      const embed = new EmbedBuilder()
        .setColor('#00AA00')
        .setTitle('Logs Cleared')
        .setDescription('All logs have been successfully cleared');
      
      return await interaction.reply({ embeds: [embed] });
    }

    const voiceCount = logs.voiceLogs?.length || 0;
    const chatCount = logs.chatLogs?.length || 0;
    const channelCount = logs.channelLogs?.length || 0;
    const totalCount = voiceCount + chatCount + channelCount;

    // Calculate statistics
    const voiceActions = {};
    (logs.voiceLogs || []).forEach(log => {
      voiceActions[log.action] = (voiceActions[log.action] || 0) + 1;
    });

    const channelActions = {};
    (logs.channelLogs || []).forEach(log => {
      channelActions[log.action] = (channelActions[log.action] || 0) + 1;
    });

    const topChatUsers = {};
    (logs.chatLogs || []).forEach(log => {
      topChatUsers[log.username] = (topChatUsers[log.username] || 0) + 1;
    });

    const sortedUsers = Object.entries(topChatUsers)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const embed = new EmbedBuilder()
      .setColor('#00FFFF')
      .setTitle('📊 All Logs Summary')
      .addFields(
        {
          name: 'Total Logs',
          value: `${totalCount} entries`,
          inline: true
        },
        {
          name: 'Voice Logs',
          value: `${voiceCount} entries`,
          inline: true
        },
        {
          name: 'Chat Logs',
          value: `${chatCount} entries`,
          inline: true
        },
        {
          name: 'Channel Logs',
          value: `${channelCount} entries`,
          inline: true
        },
        {
          name: 'Max Logs Per Category',
          value: `${logs.maxLogsPerCategory}`,
          inline: true
        }
      );

    if (Object.keys(voiceActions).length > 0) {
      const voiceActionsText = Object.entries(voiceActions)
        .map(([action, count]) => `${action}: ${count}`)
        .join('\n');
      embed.addFields({
        name: '🎙️ Voice Actions',
        value: voiceActionsText || 'None',
        inline: true
      });
    }

    if (Object.keys(channelActions).length > 0) {
      const channelActionsText = Object.entries(channelActions)
        .map(([action, count]) => `${action}: ${count}`)
        .join('\n');
      embed.addFields({
        name: '📢 Channel Actions',
        value: channelActionsText || 'None',
        inline: true
      });
    }

    if (sortedUsers.length > 0) {
      const topUsersText = sortedUsers
        .map(([username, count]) => `${username}: ${count}`)
        .join('\n');
      embed.addFields({
        name: '💬 Top Chat Users',
        value: topUsersText || 'None',
        inline: false
      });
    }

    embed.setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
