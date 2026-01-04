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
    .setName('channellog')
    .setDescription('View channel activity logs (create, delete, update)')
    .addIntegerOption(option =>
      option
        .setName('limit')
        .setDescription('Number of logs to display (default: 10, max: 50)')
        .setRequired(false)
    )
    .addStringOption(option =>
      option
        .setName('action')
        .setDescription('Filter by action type')
        .setChoices(
          { name: 'Created', value: 'CREATED' },
          { name: 'Deleted', value: 'DELETED' },
          { name: 'Updated', value: 'UPDATED' }
        )
        .setRequired(false)
    ),
  
  async execute(interaction) {
    const logs = loadLogs();
    let channelLogs = logs.channelLogs || [];
    
    const limit = Math.min(interaction.options.getInteger('limit') || 10, 50);
    const filterAction = interaction.options.getString('action');

    if (filterAction) {
      channelLogs = channelLogs.filter(log => log.action === filterAction);
    }

    // Get the most recent logs
    const recentLogs = channelLogs.slice(-limit).reverse();

    if (recentLogs.length === 0) {
      const embed = new EmbedBuilder()
        .setColor('#FF0000')
        .setTitle('Channel Logs')
        .setDescription('No channel logs found with the specified filters');
      
      return await interaction.reply({ embeds: [embed] });
    }

    const embed = new EmbedBuilder()
      .setColor('#9900FF')
      .setTitle('Channel Activity Logs')
      .setDescription(`Showing ${recentLogs.length} most recent logs`)
      .setTimestamp();

    recentLogs.forEach((log, index) => {
      let fieldValue = `
**Action:** ${log.action}
**Channel:** ${log.channelName}
**Type:** ${log.channelType}
**Time:** ${new Date(log.timestamp).toLocaleString()}`;

      if (log.changes) {
        fieldValue += `\n**Changes:** ${log.changes}`;
      }

      if (log.topic && log.action !== 'DELETED') {
        fieldValue += `\n**Topic:** ${log.topic}`;
      }

      embed.addFields({
        name: `Log #${index + 1}`,
        value: fieldValue,
        inline: false
      });
    });

    await interaction.reply({ embeds: [embed] });
  },
};
