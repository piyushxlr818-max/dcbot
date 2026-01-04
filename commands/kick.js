const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a user from the server')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User to kick')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for kick')
        .setRequired(false)
    ),
  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';

    if (!interaction.member.permissions.has('KickMembers')) {
      return interaction.reply({ content: 'You need KickMembers permission to use this command.', ephemeral: true });
    }

    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!member) {
      return interaction.reply({ content: 'User not found in server.', ephemeral: true });
    }

    await member.kick(reason).catch(() => {
      interaction.reply({ content: 'Error kicking user.', ephemeral: true });
    });

    await interaction.reply({ content: `Kicked ${user.tag} for: ${reason}` });
  },
};
