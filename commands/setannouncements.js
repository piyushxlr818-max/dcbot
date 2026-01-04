const { SlashCommandBuilder, ChannelType } = require('discord.js');
const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '../data/announcement-config.json');
const dataDir = path.join(__dirname, '../data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

function loadConfig() {
  if (fs.existsSync(configPath)) {
    return JSON.parse(fs.readFileSync(configPath, 'utf8'));
  }
  return {};
}

function saveConfig(data) {
  fs.writeFileSync(configPath, JSON.stringify(data, null, 2));
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setannouncements')
    .setDescription('Set the channel for automatic announcements')
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Channel for announcements')
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(true)
    ),
  async execute(interaction) {
    const channel = interaction.options.getChannel('channel');

    if (!interaction.member.permissions.has('ManageChannels')) {
      return interaction.reply({ content: 'You need ManageChannels permission to use this command.', ephemeral: true });
    }

    const config = loadConfig();
    config.announcementChannelId = channel.id;
    saveConfig(config);

    await interaction.reply({
      content: `✓ Announcement channel set to ${channel}`,
      ephemeral: true,
    });
  },
};
