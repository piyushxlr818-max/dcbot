const { SlashCommandBuilder } = require('discord.js');
const securityMonitor = require('../utils/securityMonitor');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('bans')
    .setDescription('View recent bans and ban information'),
  
  async execute(interaction, client) {
    const guild = interaction.guild;

    try {
      const bans = await guild.bans.fetch({ limit: 25 });

      if (bans.size === 0) {
        return await interaction.reply({ 
          content: '✅ No bans in this server', 
          ephemeral: true 
        });
      }

      let banText = `🚫 **ACTIVE BANS (${bans.size})**\n\n`;
      
      bans.forEach((ban, index) => {
        banText += `${index + 1}. **${ban.user.tag}** (${ban.user.id})\n`;
        if (ban.reason) {
          banText += `   └─ Reason: ${ban.reason}\n`;
        }
        banText += '\n';
      });

      await interaction.reply({ 
        content: banText, 
        ephemeral: true 
      });
    } catch (error) {
      console.error('Error fetching bans:', error);
      await interaction.reply({ 
        content: '❌ Could not fetch bans. Make sure the bot has permission.', 
        ephemeral: true 
      });
    }
  }
};
