const { SlashCommandBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const holidaysPath = path.join(__dirname, '../data/holidays.json');
const dataDir = path.join(__dirname, '../data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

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
    .setName('addholiday')
    .setDescription('Add a holiday to announcement list')
    .addStringOption(option =>
      option.setName('name')
        .setDescription('Holiday name (e.g., Christmas)')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('date')
        .setDescription('Date in MM-DD format')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('emoji')
        .setDescription('Emoji for holiday')
        .setRequired(false)
    ),
  async execute(interaction) {
    const name = interaction.options.getString('name');
    const date = interaction.options.getString('date');
    const emoji = interaction.options.getString('emoji') || '🎉';

    if (!/^\d{2}-\d{2}$/.test(date)) {
      return interaction.reply({ content: 'Please use MM-DD format', ephemeral: true });
    }

    const holidays = loadHolidays();
    holidays[date] = { name, emoji };
    saveHolidays(holidays);

    await interaction.reply({
      content: `✓ Added ${emoji} ${name} on ${date}`,
      ephemeral: true,
    });
  },
};
