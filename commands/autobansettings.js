const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '../data/security-config.json');

function loadConfig() {
  if (fs.existsSync(configPath)) {
    return JSON.parse(fs.readFileSync(configPath, 'utf8'));
  }
  return {};
}

function saveConfig(cfg) {
  fs.writeFileSync(configPath, JSON.stringify(cfg, null, 2));
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('autobansettings')
    .setDescription('Configure automatic banning for spam/unwanted content')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addBooleanOption(option => option.setName('enabled').setDescription('Enable auto-ban').setRequired(false))
    .addIntegerOption(option => option.setName('violation_threshold').setDescription('Number of violations before auto-ban (default: 3)').setRequired(false))
    .addBooleanOption(option => option.setName('block_images').setDescription('Auto-delete and track image violations').setRequired(false))
    .addBooleanOption(option => option.setName('block_links').setDescription('Auto-delete and track link violations').setRequired(false))
    .addBooleanOption(option => option.setName('mute_on_spam').setDescription('Mute spammers before ban').setRequired(false)),

  async execute(interaction) {
    // Check if user is admin or owner
    const isOwner = interaction.user.id === process.env.OWNER_ID;
    const isAdmin = interaction.memberPermissions?.has(PermissionFlagsBits.Administrator);
    
    if (!isOwner && !isAdmin) {
      return interaction.reply({ content: 'Only admins can configure auto-ban settings.', ephemeral: true });
    }

    const cfg = loadConfig();

    const enabled = interaction.options.getBoolean('enabled');
    const threshold = interaction.options.getInteger('violation_threshold');
    const blockImages = interaction.options.getBoolean('block_images');
    const blockLinks = interaction.options.getBoolean('block_links');
    const muteOnSpam = interaction.options.getBoolean('mute_on_spam');

    if (typeof enabled === 'boolean') cfg.autoBanEnabled = enabled;
    if (threshold !== null) cfg.autoBanViolationThreshold = Math.max(1, threshold);
    if (typeof blockImages === 'boolean') cfg.blockImages = blockImages;
    if (typeof blockLinks === 'boolean') cfg.blockAllLinks = blockLinks;
    if (typeof muteOnSpam === 'boolean') cfg.muteOnSpam = muteOnSpam;

    saveConfig(cfg);

    const embed = new EmbedBuilder()
      .setTitle('⚙️ Auto-Ban Settings Updated')
      .setColor('#FF0000')
      .setTimestamp()
      .addFields(
        { name: 'Auto-Ban Enabled', value: String(cfg.autoBanEnabled), inline: true },
        { name: 'Violation Threshold', value: String(cfg.autoBanViolationThreshold || 3), inline: true },
        { name: 'Block Images', value: String(cfg.blockImages), inline: true },
        { name: 'Block Links', value: String(cfg.blockAllLinks), inline: true },
        { name: 'Mute on Spam', value: String(cfg.muteOnSpam), inline: true },
        { name: 'Time Window', value: `${(cfg.autoBanTimeWindow || 3600000) / 1000 / 60} minutes`, inline: true }
      )
      .setDescription('Users will be automatically banned after reaching the violation threshold for spam, unwanted links, or images.');

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};