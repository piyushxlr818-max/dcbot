const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('removerole')
    .setDescription('Remove a role from a user')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User to remove role from')
        .setRequired(true)
    )
    .addRoleOption(option =>
      option.setName('role')
        .setDescription('Role to remove')
        .setRequired(true)
    ),
  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const role = interaction.options.getRole('role');

    if (!interaction.member.permissions.has('ManageRoles')) {
      return interaction.reply({ content: 'You need ManageRoles permission to use this command.', ephemeral: true });
    }

    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!member) {
      return interaction.reply({ content: 'User not found in server.', ephemeral: true });
    }

    await member.roles.remove(role).catch(() => {
      interaction.reply({ content: 'Error removing role.', ephemeral: true });
    });

    await interaction.reply({ content: `Removed ${role.name} role from ${user.tag}` });
  },
};
