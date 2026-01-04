const { SlashCommandBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const securityConfigPath = path.join(__dirname, '../data/security-config.json');

function loadSecurityConfig() {
  if (fs.existsSync(securityConfigPath)) {
    return JSON.parse(fs.readFileSync(securityConfigPath, 'utf8'));
  }
  return {
    enabled: false,
    bannedWords: [],
    bannedLinks: [],
    bannedDomains: [],
    spamThreshold: 5,
    spamTimeWindow: 5000,
    autoDeleteLinks: true,
    blockAllLinks: false,
    blockImages: false,
    whitelistLinks: [],
    muteOnSpam: true,
    userSpamCount: {},
  };
}

function saveSecurityConfig(data) {
  fs.writeFileSync(securityConfigPath, JSON.stringify(data, null, 2));
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unbanword')
    .setDescription('Remove a banned word')
    .addStringOption(option =>
      option.setName('word')
        .setDescription('Word to unban')
        .setRequired(true)
    ),
  async execute(interaction) {
    if (!interaction.member.permissions.has('ManageGuild')) {
      return interaction.reply({ content: 'You need ManageGuild permission to use this command.', ephemeral: true });
    }

    const word = interaction.options.getString('word');
    const config = loadSecurityConfig();

    const index = config.bannedWords.indexOf(word);
    if (index === -1) {
      return interaction.reply({ content: 'This word is not banned.', ephemeral: true });
    }

    config.bannedWords.splice(index, 1);
    saveSecurityConfig(config);

    await interaction.reply({ content: `✓ Removed banned word: "${word}"`, ephemeral: true });
  },
};
