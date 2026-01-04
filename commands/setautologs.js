const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '../data/logging-config.json');

function loadConfig() {
  if (fs.existsSync(configPath)) {
    return JSON.parse(fs.readFileSync(configPath, 'utf8'));
  }
  return { autoDelivery: { enabled: false, recipientId: null, channelId: null, events: { voice: false, chat: false, channel: false }, dm: true } };
}

function saveConfig(cfg) {
  fs.writeFileSync(configPath, JSON.stringify(cfg, null, 2));
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setautologs')
    .setDescription('Configure automatic log delivery')
    .addBooleanOption(option => option.setName('enabled').setDescription('Enable or disable automatic logs').setRequired(false))
    .addUserOption(option => option.setName('recipient').setDescription('User to receive DMs').setRequired(false))
    .addStringOption(option => option.setName('events').setDescription('Comma-separated list of events: voice,chat,channel').setRequired(false))
    .addBooleanOption(option => option.setName('dm').setDescription('Send as DM (true) or to channel configured (false)').setRequired(false)),

  async execute(interaction) {
    // Only allow owner or admin roles
    const ownerId = process.env.OWNER_ID;
    if (ownerId && interaction.user.id !== ownerId) {
      return interaction.reply({ content: 'Only the owner can configure auto logs.', ephemeral: true });
    }

    const cfg = loadConfig();

    const enabled = interaction.options.getBoolean('enabled');
    const recipient = interaction.options.getUser('recipient');
    const events = interaction.options.getString('events');
    const dm = interaction.options.getBoolean('dm');

    if (typeof enabled === 'boolean') cfg.autoDelivery.enabled = enabled;
    if (recipient) cfg.autoDelivery.recipientId = recipient.id;
    if (typeof dm === 'boolean') cfg.autoDelivery.dm = dm;
    if (events) {
      const parts = events.split(',').map(s => s.trim().toLowerCase());
      cfg.autoDelivery.events = { voice: false, chat: false, channel: false };
      parts.forEach(p => { if (['voice','chat','channel'].includes(p)) cfg.autoDelivery.events[p] = true; });
    }

    saveConfig(cfg);

    const embed = new EmbedBuilder()
      .setTitle('Auto Logging Configuration Updated')
      .setColor('#00AA00')
      .setTimestamp()
      .setDescription('Automatic log delivery settings have been updated.');

    embed.addFields(
      { name: 'Enabled', value: String(cfg.autoDelivery.enabled), inline: true },
      { name: 'Recipient', value: cfg.autoDelivery.recipientId || 'Not set', inline: true },
      { name: 'DM Mode', value: String(cfg.autoDelivery.dm), inline: true },
      { name: 'Events', value: Object.keys(cfg.autoDelivery.events).filter(k => cfg.autoDelivery.events[k]).join(', ') || 'None', inline: false }
    );

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};