const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a user from the server')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User to ban')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for ban')
        .setRequired(false)
    ),
  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';

    if (!interaction.member.permissions.has('BanMembers')) {
      return interaction.reply({ content: 'You need BanMembers permission to use this command.', ephemeral: true });
    }

    await interaction.guild.members.ban(user, { reason }).catch(() => {
      interaction.reply({ content: 'Error banning user.', ephemeral: true });
    });

    await interaction.reply({ content: `Banned ${user.tag} for: ${reason}` });
  },
};
