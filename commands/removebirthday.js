const { SlashCommandBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const birthdaysPath = path.join(__dirname, '../data/birthdays.json');

function loadBirthdays() {
  if (fs.existsSync(birthdaysPath)) {
    return JSON.parse(fs.readFileSync(birthdaysPath, 'utf8'));
  }
  return {};
}

function saveBirthdays(data) {
  fs.writeFileSync(birthdaysPath, JSON.stringify(data, null, 2));
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('removebirthday')
    .setDescription('Remove a birthday')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User (leave empty for yourself)')
        .setRequired(false)
    ),
  async execute(interaction) {
    const user = interaction.options.getUser('user') || interaction.user;
    const birthdays = loadBirthdays();

    if (!birthdays[user.id]) {
      return interaction.reply({ content: 'No birthday found for this user.', ephemeral: true });
    }

    delete birthdays[user.id];
    saveBirthdays(birthdays);

    await interaction.reply({
      content: `✓ Removed birthday for ${user.username}`,
      ephemeral: true,
    });
  },
};
