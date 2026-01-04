const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const birthdaysPath = path.join(__dirname, '../data/birthdays.json');

// Ensure data directory exists
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Load birthdays
function loadBirthdays() {
  if (fs.existsSync(birthdaysPath)) {
    return JSON.parse(fs.readFileSync(birthdaysPath, 'utf8'));
  }
  return {};
}

// Save birthdays
function saveBirthdays(data) {
  fs.writeFileSync(birthdaysPath, JSON.stringify(data, null, 2));
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setbirthday')
    .setDescription('Set your birthday')
    .addStringOption(option =>
      option.setName('date')
        .setDescription('Date in MM-DD format (e.g., 01-15)')
        .setRequired(true)
    )
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User (leave empty for yourself)')
        .setRequired(false)
    ),
  async execute(interaction) {
    const user = interaction.options.getUser('user') || interaction.user;
    const date = interaction.options.getString('date');

    // Validate date format
    if (!/^\d{2}-\d{2}$/.test(date)) {
      return interaction.reply({ content: 'Please use MM-DD format (e.g., 01-15)', ephemeral: true });
    }

    const birthdays = loadBirthdays();
    birthdays[user.id] = { username: user.username, date };
    saveBirthdays(birthdays);

    await interaction.reply({
      content: `✓ Birthday set for ${user.username}: ${date}`,
      ephemeral: true,
    });
  },
};
