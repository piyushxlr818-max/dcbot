const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Shows all available commands'),
  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor('#0099ff')
      .setTitle('Bot Commands')
      .setDescription('Here are all available commands:')
      .addFields(
        { name: '/ping', value: 'Replies with Pong!', inline: false },
        { name: '/hello', value: 'Greets you with your username', inline: false },
        { name: '/help', value: 'Shows this help menu', inline: false },
        { name: '/info', value: 'Shows bot information', inline: false },
        { name: '/server', value: 'Shows server information', inline: false },
        { name: '/user', value: 'Shows your user information', inline: false },
        { name: '\n**📊 Logging Commands:**', value: 'Track and view server activity', inline: false },
        { name: '/voicelog', value: 'View voice channel activity logs', inline: false },
        { name: '/chatlog', value: 'View chat message logs', inline: false },
        { name: '/channellog', value: 'View channel modification logs', inline: false },
        { name: '/alllogs', value: 'View all logs summary and statistics', inline: false }
      )
      .setTimestamp()
      .setFooter({ text: 'Bot Commands' });

    await interaction.reply({ embeds: [embed] });
  },
};
