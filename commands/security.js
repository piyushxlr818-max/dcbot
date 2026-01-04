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
    .setName('security')
    .setDescription('Manage server security settings')
    .addSubcommand(sub =>
      sub.setName('enable')
        .setDescription('Enable security system')
    )
    .addSubcommand(sub =>
      sub.setName('disable')
        .setDescription('Disable security system')
    )
    .addSubcommand(sub =>
      sub.setName('status')
        .setDescription('Show security status')
    ),
  async execute(interaction) {
    if (!interaction.member.permissions.has('ManageGuild')) {
      return interaction.reply({ content: 'You need ManageGuild permission to use this command.', ephemeral: true });
    }

    const subcommand = interaction.options.getSubcommand();
    const config = loadSecurityConfig();

    if (subcommand === 'enable') {
      config.enabled = true;
      saveSecurityConfig(config);
      await interaction.reply({ content: '✓ Security system enabled!', ephemeral: true });
    } else if (subcommand === 'disable') {
      config.enabled = false;
      saveSecurityConfig(config);
      await interaction.reply({ content: '✓ Security system disabled!', ephemeral: true });
    } else if (subcommand === 'status') {
      await interaction.reply({
        embeds: [{
          color: config.enabled ? 0x00ff00 : 0xff0000,
          title: '🔒 Security Status',
          fields: [
            { name: 'Status', value: config.enabled ? '🟢 Enabled' : '🔴 Disabled', inline: true },
            { name: 'Block All Links', value: config.blockAllLinks ? 'Yes' : 'No', inline: true },
            { name: 'Block Images', value: config.blockImages ? 'Yes' : 'No', inline: true },
            { name: 'Banned Words', value: config.bannedWords.length.toString(), inline: true },
            { name: 'Banned Links', value: config.bannedLinks.length.toString(), inline: true },
            { name: 'Spam Threshold', value: `${config.spamThreshold} messages`, inline: true },
          ],
        }],
        ephemeral: true,
      });
    }
  },
};
