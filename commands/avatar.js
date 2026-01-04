const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('avatar')
    .setDescription('Shows user avatar')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User to get avatar from')
        .setRequired(false)
    ),
  async execute(interaction) {
    const user = interaction.options.getUser('user') || interaction.user;
    await interaction.reply({
      embeds: [{
        color: 0x0099ff,
        title: `${user.username}'s Avatar`,
        image: { url: user.displayAvatarURL({ size: 512 }) },
      }],
    });
  },
};
