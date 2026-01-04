const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rolelist')
    .setDescription('Shows all server roles'),
  async execute(interaction) {
    const roles = interaction.guild.roles.cache
      .filter(role => role.name !== '@everyone')
      .map(role => `${role.name} - Members: ${role.members.size}`)
      .join('\n');

    await interaction.reply({
      embeds: [{
        color: 0x0099ff,
        title: 'Server Roles',
        description: roles || 'No roles found',
        footer: { text: `Total roles: ${interaction.guild.roles.cache.size}` },
      }],
    });
  },
};
