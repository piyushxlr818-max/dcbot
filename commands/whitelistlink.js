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
    .setName('whitelistlink')
    .setDescription('Add a link to whitelist')
    .addStringOption(option =>
      option.setName('link')
        .setDescription('Link to whitelist')
        .setRequired(true)
    ),
  async execute(interaction) {
    if (!interaction.member.permissions.has('ManageGuild')) {
      return interaction.reply({ content: 'You need ManageGuild permission to use this command.', ephemeral: true });
    }

    const link = interaction.options.getString('link');
    const config = loadSecurityConfig();

    if (config.whitelistLinks.includes(link)) {
      return interaction.reply({ content: 'This link is already whitelisted.', ephemeral: true });
    }

    config.whitelistLinks.push(link);
    saveSecurityConfig(config);

    await interaction.reply({ content: `✓ Whitelisted link: ${link}`, ephemeral: true });
  },
};
