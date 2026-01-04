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
    .setName('voicelog')
    .setDescription('View voice channel logs')
    .addIntegerOption(option =>
      option
        .setName('limit')
        .setDescription('Number of logs to display (default: 10, max: 50)')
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
    let voiceLogs = logs.voiceLogs || [];
    
    const limit = Math.min(interaction.options.getInteger('limit') || 10, 50);
    const filterUser = interaction.options.getUser('user');

    if (filterUser) {
      voiceLogs = voiceLogs.filter(log => log.userId === filterUser.id);
    }

    // Get the most recent logs
    const recentLogs = voiceLogs.slice(-limit).reverse();

    if (recentLogs.length === 0) {
      const embed = new EmbedBuilder()
        .setColor('#FF0000')
        .setTitle('Voice Logs')
        .setDescription(filterUser ? `No voice logs found for ${filterUser.username}` : 'No voice logs found');
      
      return await interaction.reply({ embeds: [embed] });
    }

    const embed = new EmbedBuilder()
      .setColor('#00AA00')
      .setTitle('Voice Channel Logs')
      .setDescription(`Showing ${recentLogs.length} most recent logs`)
      .setTimestamp();

    recentLogs.forEach((log, index) => {
      const fieldValue = `
**User:** ${log.username}
**Action:** ${log.action}
**Channel:** ${log.action === 'JOINED' || log.action === 'SWITCHED' ? log.newChannel : log.oldChannel}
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
