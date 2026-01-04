const { SlashCommandBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const holidaysPath = path.join(__dirname, '../data/holidays.json');

function loadHolidays() {
  if (fs.existsSync(holidaysPath)) {
    return JSON.parse(fs.readFileSync(holidaysPath, 'utf8'));
  }
  return {};
}

function saveHolidays(data) {
  fs.writeFileSync(holidaysPath, JSON.stringify(data, null, 2));
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('removeholiday')
    .setDescription('Remove a holiday')
    .addStringOption(option =>
      option.setName('date')
        .setDescription('Date in MM-DD format')
        .setRequired(true)
    ),
  async execute(interaction) {
    const date = interaction.options.getString('date');
    const holidays = loadHolidays();

    if (!holidays[date]) {
      return interaction.reply({ content: 'Holiday not found.', ephemeral: true });
    }

    delete holidays[date];
    saveHolidays(holidays);

    await interaction.reply({
      content: `✓ Removed holiday on ${date}`,
      ephemeral: true,
    });
  },
};
