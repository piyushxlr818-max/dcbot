const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('info')
    .setDescription('Shows information about the bot'),
  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor('#0099ff')
      .setTitle('Bot Information')
      .addFields(
        { name: 'Bot Name', value: interaction.client.user.username, inline: true },
        { name: 'Bot ID', value: interaction.client.user.id, inline: true },
        { name: 'Servers', value: interaction.client.guilds.cache.size.toString(), inline: true },
        { name: 'Uptime', value: `${Math.floor(interaction.client.uptime / 1000)} seconds`, inline: true },
        { name: 'Library', value: 'Discord.js v14', inline: true },
        { name: 'Status', value: '🟢 Online', inline: true }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
