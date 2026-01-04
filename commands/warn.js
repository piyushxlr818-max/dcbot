const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a user')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User to warn')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for warning')
        .setRequired(false)
    ),
  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';

    if (!interaction.member.permissions.has('ModerateMembers')) {
      return interaction.reply({ content: 'You need ModerateMembers permission to use this command.', ephemeral: true });
    }

    await interaction.reply({
      embeds: [{
        color: 0xff0000,
        title: 'User Warned',
        description: `${user.tag} has been warned`,
        fields: [
          { name: 'Reason', value: reason, inline: false },
          { name: 'Warned by', value: interaction.user.tag, inline: false },
        ],
      }],
    });
  },
};
