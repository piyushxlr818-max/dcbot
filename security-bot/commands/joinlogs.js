const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('joinlogs')
    .setDescription('View member join logs')
    .addIntegerOption(option =>
      option
        .setName('limit')
        .setDescription('Number of logs to show (default: 10)')
        .setRequired(false)
        .setMinValue(1)
        .setMaxValue(100)
    ),
  
  async execute(interaction, client) {
    const limit = interaction.options.getInteger('limit') || 10;
    const logPath = path.join(__dirname, '../data/security-log.json');

    try {
      if (!fs.existsSync(logPath)) {
        return await interaction.reply({ 
          content: '📭 No join logs found yet.', 
          ephemeral: true 
        });
      }

      const logs = JSON.parse(fs.readFileSync(logPath, 'utf8'));
      const joinLogs = logs.memberJoins || [];

      if (joinLogs.length === 0) {
        return await interaction.reply({ 
          content: '📭 No member joins recorded yet.', 
          ephemeral: true 
        });
      }

      // Get latest entries
      const recentJoins = joinLogs.slice(-limit).reverse();

      const embed = new EmbedBuilder()
        .setColor('#00FF00')
        .setTitle(`📥 Member Join Logs (${recentJoins.length}/${joinLogs.length})`)
        .setDescription(`Showing last ${recentJoins.length} joins`)
        .setThumbnail(client.user.avatarURL());

      let logText = '';
      recentJoins.forEach((join, index) => {
        const time = new Date(join.timestamp).toLocaleString();
        const accountAge = join.createdAt ? `(${new Date(join.createdAt).toLocaleDateString()})` : '';
        logText += `**${index + 1}.** ${join.memberTag} ${accountAge}\n`;
        logText += `   └─ Time: ${time}\n\n`;
      });

      embed.addFields(
        { name: 'Join Events', value: logText || 'No logs', inline: false }
      );

      embed.setFooter({ text: `Total Joins: ${joinLogs.length} | Security Bot`, iconURL: client.user.avatarURL() });
      embed.setTimestamp();

      await interaction.reply({ embeds: [embed], ephemeral: true });

    } catch (error) {
      console.error('Error fetching join logs:', error);
      await interaction.reply({ 
        content: '❌ Error reading join logs.', 
        ephemeral: true 
      });
    }
  }
};
