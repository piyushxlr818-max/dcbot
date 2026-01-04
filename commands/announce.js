const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require('discord.js');
const fs = require('fs');
const path = require('path');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('announce')
    .setDescription('Post an announcement to a channel')
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Channel to announce in')
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('title')
        .setDescription('Announcement title')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('message')
        .setDescription('Announcement message')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('image')
        .setDescription('Image URL')
        .setRequired(false)
    ),
  async execute(interaction) {
    const channel = interaction.options.getChannel('channel');
    const title = interaction.options.getString('title');
    const message = interaction.options.getString('message');
    const imageUrl = interaction.options.getString('image');

    if (!interaction.member.permissions.has('ManageMessages')) {
      return interaction.reply({ content: 'You need ManageMessages permission to use this command.', ephemeral: true });
    }

    const embed = new EmbedBuilder()
      .setColor(0x0099ff)
      .setTitle(`📢 ${title}`)
      .setDescription(message)
      .setTimestamp();

    if (imageUrl) {
      embed.setImage(imageUrl);
    }

    try {
      await channel.send({ embeds: [embed] });
      await interaction.reply({
        content: `✓ Announcement posted to ${channel}`,
        ephemeral: true,
      });
    } catch (error) {
      await interaction.reply({
        content: 'Error posting announcement.',
        ephemeral: true,
      });
    }
  },
};
