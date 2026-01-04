const { SlashCommandBuilder } = require('discord.js');
const securityMonitor = require('../utils/securityMonitor');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('alerts')
    .setDescription('View all active security alerts'),
  
  async execute(interaction, client) {
    const guild = interaction.guild;
    const overview = securityMonitor.getSecurityOverview(guild);

    if (overview.alerts.length === 0) {
      return await interaction.reply({ 
        content: '✅ No active alerts!', 
        ephemeral: true 
      });
    }

    let alertText = '🚨 **ACTIVE ALERTS**\n\n';
    overview.alerts.forEach((alert, index) => {
      const severityEmoji = {
        critical: '🔴',
        high: '🟠',
        medium: '🟡',
        low: '🔵'
      };

      alertText += `${index + 1}. ${severityEmoji[alert.severity]} **${alert.title}** [${alert.severity}]\n`;
      alertText += `   └─ ${alert.description}\n`;
      alertText += `   └─ ${new Date(alert.timestamp).toLocaleString()}\n\n`;
    });

    await interaction.reply({ 
      content: alertText, 
      ephemeral: true 
    });
  }
};
