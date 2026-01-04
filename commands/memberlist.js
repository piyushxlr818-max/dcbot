const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('memberlist')
    .setDescription('Shows member list with role info')
    .addIntegerOption(option =>
      option.setName('limit')
        .setDescription('Number of members to show (1-25)')
        .setRequired(false)
    ),
  async execute(interaction) {
    const limit = Math.min(interaction.options.getInteger('limit') || 10, 25);
    const members = await interaction.guild.members.fetch({ limit });

    const memberList = members
      .map(member => `${member.user.tag} - ${member.roles.highest.name || 'No Role'}`)
      .join('\n');

    await interaction.reply({
      embeds: [{
        color: 0x0099ff,
        title: 'Member List',
        description: memberList || 'No members found',
        footer: { text: `Showing ${Math.min(limit, members.size)} members` },
      }],
    });
  },
};
