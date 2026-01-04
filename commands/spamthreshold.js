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
    .setName('spamthreshold')
    .setDescription('Set spam detection threshold')
    .addIntegerOption(option =>
      option.setName('count')
        .setDescription('Number of messages before spam action (1-20)')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(20)
    ),
  async execute(interaction) {
    if (!interaction.member.permissions.has('ManageGuild')) {
      return interaction.reply({ content: 'You need ManageGuild permission to use this command.', ephemeral: true });
    }

    const count = interaction.options.getInteger('count');
    const config = loadSecurityConfig();

    config.spamThreshold = count;
    saveSecurityConfig(config);

    await interaction.reply({
      content: `✓ Spam threshold set to ${count} messages`,
      ephemeral: true,
    });
  },
};
