const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mute')
    .setDescription('Mute a user')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User to mute')
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName('seconds')
        .setDescription('Duration in seconds (0 to unmute)')
        .setRequired(true)
    ),
  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const seconds = interaction.options.getInteger('seconds');

    if (!interaction.member.permissions.has('ModerateMembers')) {
      return interaction.reply({ content: 'You need ModerateMembers permission to use this command.', ephemeral: true });
    }

    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!member) {
      return interaction.reply({ content: 'User not found in server.', ephemeral: true });
    }

    if (seconds === 0) {
      await member.timeout(null).catch(() => {
        interaction.reply({ content: 'Error unmuting user.', ephemeral: true });
      });
      await interaction.reply({ content: `${user.tag} has been unmuted.` });
    } else {
      await member.timeout(seconds * 1000).catch(() => {
        interaction.reply({ content: 'Error muting user.', ephemeral: true });
      });
      await interaction.reply({ content: `${user.tag} has been muted for ${seconds} seconds.` });
    }
  },
};
