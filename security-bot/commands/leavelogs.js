const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leavelogs')
    .setDescription('View member leave logs')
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
          content: '📭 No leave logs found yet.', 
          ephemeral: true 
        });
      }

      const logs = JSON.parse(fs.readFileSync(logPath, 'utf8'));
      const leaveLogs = logs.memberLeaves || [];

      if (leaveLogs.length === 0) {
        return await interaction.reply({ 
          content: '📭 No member leaves recorded yet.', 
          ephemeral: true 
        });
      }

      // Get latest entries
      const recentLeaves = leaveLogs.slice(-limit).reverse();

      const embed = new EmbedBuilder()
        .setColor('#FF0000')
        .setTitle(`📤 Member Leave Logs (${recentLeaves.length}/${leaveLogs.length})`)
        .setDescription(`Showing last ${recentLeaves.length} leaves`)
        .setThumbnail(client.user.avatarURL());

      let logText = '';
      recentLeaves.forEach((leave, index) => {
        const time = new Date(leave.timestamp).toLocaleString();
        const roles = leave.roles ? leave.roles.split(', ').slice(0, 3).join(', ') : 'No roles';
        logText += `**${index + 1}.** ${leave.memberTag}\n`;
        logText += `   ├─ Time: ${time}\n`;
        logText += `   └─ Roles: ${roles}\n\n`;
      });

      embed.addFields(
        { name: 'Leave Events', value: logText || 'No logs', inline: false }
      );

      embed.setFooter({ text: `Total Leaves: ${leaveLogs.length} | Security Bot`, iconURL: client.user.avatarURL() });
      embed.setTimestamp();

      await interaction.reply({ embeds: [embed], ephemeral: true });

    } catch (error) {
      console.error('Error fetching leave logs:', error);
      await interaction.reply({ 
        content: '❌ Error reading leave logs.', 
        ephemeral: true 
      });
    }
  }
};
