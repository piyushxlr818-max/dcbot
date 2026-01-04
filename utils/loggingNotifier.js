const { EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '../data/logging-config.json');

function loadConfig() {
  if (fs.existsSync(configPath)) {
    return JSON.parse(fs.readFileSync(configPath, 'utf8'));
  }
  return { autoDelivery: { enabled: false, recipientId: null, channelId: null, events: { voice: false, chat: false, channel: false }, dm: true } };
}

async function sendLog(client, type, logData) {
  try {
    const config = loadConfig();

    // Allow env override: AUTO_LOG_DELIVERY=true
    const enabledEnv = (process.env.AUTO_LOG_DELIVERY === 'true');
    const enabled = (config.autoDelivery && config.autoDelivery.enabled) || enabledEnv;
    if (!enabled) return;

    // Determine which events are enabled (config file OR AUTO_LOG_EVENTS env var)
    let eventsEnabled = (config.autoDelivery && config.autoDelivery.events) ? config.autoDelivery.events : {};
    if (process.env.AUTO_LOG_EVENTS) {
      const envList = process.env.AUTO_LOG_EVENTS.split(',').map(s => s.trim().toLowerCase());
      eventsEnabled = envList.reduce((acc, ev) => { acc[ev] = true; return acc; }, {});
    }

    if (!eventsEnabled[type]) return;

    const recipientId = config.autoDelivery.recipientId || process.env.OWNER_ID || process.env.AUTO_LOG_RECIPIENT;
    const channelId = config.autoDelivery.channelId || process.env.AUTO_LOG_CHANNEL_ID;

    // Build the embed
    const embed = new EmbedBuilder()
      .setColor('#0099ff')
      .setTitle(`📥 Auto ${type.charAt(0).toUpperCase() + type.slice(1)} Log`)
      .setTimestamp();

    switch (type) {
      case 'voice':
        embed.addFields(
          { name: 'User', value: `${logData.username} (${logData.userId})`, inline: true },
          { name: 'Action', value: logData.action, inline: true },
          { name: 'From', value: logData.oldChannel || 'None', inline: true },
          { name: 'To', value: logData.newChannel || 'None', inline: true }
        ).setFooter({ text: `Guild: ${logData.guildId}` });
        break;
      case 'chat':
        embed.addFields(
          { name: 'User', value: `${logData.username} (${logData.userId})`, inline: true },
          { name: 'Channel', value: `${logData.channelName} (${logData.channelId})`, inline: true },
          { name: 'Content', value: logData.content ? (logData.content.length > 1024 ? logData.content.substring(0, 1021) + '...' : logData.content) : 'N/A', inline: false }
        ).setFooter({ text: `Guild: ${logData.guildId}` });
        break;
      case 'channel':
        embed.addFields(
          { name: 'Action', value: logData.action, inline: true },
          { name: 'Channel', value: `${logData.channelName} (${logData.channelId})`, inline: true },
          { name: 'Details', value: logData.changes || logData.topic || 'N/A', inline: false }
        ).setFooter({ text: `Guild: ${logData.guildId}` });
        break;
      default:
        embed.addFields({ name: 'Data', value: JSON.stringify(logData).slice(0, 1024) });
    }

    if (config.autoDelivery.dm && recipientId) {
      const user = await client.users.fetch(recipientId);
      if (user) {
        await user.send({ embeds: [embed] });
        console.log(`✓ Sent ${type} log DM to ${recipientId}`);
        return;
      }
    }

    if (channelId) {
      const channel = await client.channels.fetch(channelId).catch(() => null);
      if (channel) {
        await channel.send({ embeds: [embed] }).catch(() => null);
        console.log(`✓ Sent ${type} log to channel ${channelId}`);
        return;
      }
    }
  } catch (error) {
    console.error(`Error sending ${type} log:`, error.message);
  }
}

module.exports = { loadConfig, sendLog };