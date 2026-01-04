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
    .setName('bannedlist')
    .setDescription('View all banned words and links'),
  async execute(interaction) {
    const config = loadSecurityConfig();

    const embed = {
      color: 0xff0000,
      title: '🔒 Banned Content',
      fields: [
        {
          name: 'Banned Words',
          value: config.bannedWords.length > 0 ? config.bannedWords.join(', ') : 'None',
          inline: false,
        },
        {
          name: 'Banned Links',
          value: config.bannedLinks.length > 0 ? config.bannedLinks.join('\n') : 'None',
          inline: false,
        },
        {
          name: 'Whitelisted Links',
          value: config.whitelistLinks.length > 0 ? config.whitelistLinks.join('\n') : 'None',
          inline: false,
        },
      ],
    };

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
