const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('addrole')
    .setDescription('Add a role to a user')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User to add role to')
        .setRequired(true)
    )
    .addRoleOption(option =>
      option.setName('role')
        .setDescription('Role to add')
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

    await member.roles.add(role).catch(() => {
      interaction.reply({ content: 'Error adding role.', ephemeral: true });
    });

    await interaction.reply({ content: `Added ${role.name} role to ${user.tag}` });
  },
};
