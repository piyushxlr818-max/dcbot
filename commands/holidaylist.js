const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const holidaysPath = path.join(__dirname, '../data/holidays.json');

function loadHolidays() {
  if (fs.existsSync(holidaysPath)) {
    return JSON.parse(fs.readFileSync(holidaysPath, 'utf8'));
  }
  return {};
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('holidaylist')
    .setDescription('Shows all registered holidays'),
  async execute(interaction) {
    const holidays = loadHolidays();
    const holidayList = Object.entries(holidays)
      .map(([date, data]) => `${data.emoji} ${data.name} - ${date}`)
      .join('\n');

    const embed = new EmbedBuilder()
      .setColor(0xffd700)
      .setTitle('🗓️ Holiday List')
      .setDescription(holidayList || 'No holidays registered yet!')
      .setFooter({ text: `Total: ${Object.keys(holidays).length} holidays` });

    await interaction.reply({ embeds: [embed] });
  },
};
