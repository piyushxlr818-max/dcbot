const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('channellist')
    .setDescription('Shows all server channels'),
  async execute(interaction) {
    const channels = interaction.guild.channels.cache
      .map(channel => `#${channel.name} - Type: ${channel.type}`)
      .join('\n');

    await interaction.reply({
      embeds: [{
        color: 0x0099ff,
        title: 'Server Channels',
        description: channels || 'No channels found',
        footer: { text: `Total channels: ${interaction.guild.channels.cache.size}` },
      }],
    });
  },
};
