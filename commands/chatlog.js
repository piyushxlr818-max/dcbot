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
    .setName('chatlog')
    .setDescription('View chat message logs')
    .addIntegerOption(option =>
      option
        .setName('limit')
        .setDescription('Number of logs to display (default: 10, max: 50)')
        .setRequired(false)
    )
    .addChannelOption(option =>
      option
        .setName('channel')
        .setDescription('Filter logs by specific channel')
        .setRequired(false)
    )
    .addUserOption(option =>
      option
        .setName('user')
        .setDescription('Filter logs by specific user')
        .setRequired(false)
    ),
  
  async execute(interaction) {
    const logs = loadLogs();
    let chatLogs = logs.chatLogs || [];
    
    const limit = Math.min(interaction.options.getInteger('limit') || 10, 50);
    const filterChannel = interaction.options.getChannel('channel');
    const filterUser = interaction.options.getUser('user');

    if (filterChannel) {
      chatLogs = chatLogs.filter(log => log.channelId === filterChannel.id);
    }

    if (filterUser) {
      chatLogs = chatLogs.filter(log => log.userId === filterUser.id);
    }

    // Get the most recent logs
    const recentLogs = chatLogs.slice(-limit).reverse();

    if (recentLogs.length === 0) {
      const embed = new EmbedBuilder()
        .setColor('#FF0000')
        .setTitle('Chat Logs')
        .setDescription('No chat logs found with the specified filters');
      
      return await interaction.reply({ embeds: [embed] });
    }

    const embed = new EmbedBuilder()
      .setColor('#0099FF')
      .setTitle('Chat Message Logs')
      .setDescription(`Showing ${recentLogs.length} most recent logs`)
      .setTimestamp();

    recentLogs.forEach((log, index) => {
      const attachmentInfo = log.attachments.length > 0 
        ? `\n**Attachments:** ${log.attachments.map(a => a.name).join(', ')}`
        : '';

      const fieldValue = `
**User:** ${log.username}
**Channel:** #${log.channelName}
**Message:** ${log.content.substring(0, 100)}${log.content.length > 100 ? '...' : ''}${attachmentInfo}
**Time:** ${new Date(log.timestamp).toLocaleString()}`;

      embed.addFields({
        name: `Log #${index + 1}`,
        value: fieldValue,
        inline: false
      });
    });

    await interaction.reply({ embeds: [embed] });
  },
};
