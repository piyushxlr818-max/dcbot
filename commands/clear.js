const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Clear messages from channel')
    .addIntegerOption(option =>
      option.setName('amount')
        .setDescription('Number of messages to delete (1-100)')
        .setRequired(true)
    ),
  async execute(interaction) {
    const amount = interaction.options.getInteger('amount');

    if (amount < 1 || amount > 100) {
      return interaction.reply({ content: 'Please specify a number between 1 and 100.', ephemeral: true });
    }

    if (!interaction.member.permissions.has('ManageMessages')) {
      return interaction.reply({ content: 'You need ManageMessages permission to use this command.', ephemeral: true });
    }

    await interaction.channel.bulkDelete(amount, true).catch(() => {
      interaction.reply({ content: 'Error deleting messages.', ephemeral: true });
    });

    await interaction.reply({ content: `Deleted ${amount} messages.`, ephemeral: true });
  },
};
