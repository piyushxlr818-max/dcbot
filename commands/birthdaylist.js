const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const birthdaysPath = path.join(__dirname, '../data/birthdays.json');

function loadBirthdays() {
  if (fs.existsSync(birthdaysPath)) {
    return JSON.parse(fs.readFileSync(birthdaysPath, 'utf8'));
  }
  return {};
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('birthdaylist')
    .setDescription('Shows all registered birthdays'),
  async execute(interaction) {
    const birthdays = loadBirthdays();
    const birthdayList = Object.entries(birthdays)
      .map(([id, data]) => `${data.username} - ${data.date}`)
      .join('\n');

    const embed = new EmbedBuilder()
      .setColor(0xff69b4)
      .setTitle('🎂 Birthday List')
      .setDescription(birthdayList || 'No birthdays registered yet!')
      .setFooter({ text: `Total: ${Object.keys(birthdays).length} birthdays` });

    await interaction.reply({ embeds: [embed] });
  },
};
