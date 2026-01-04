const fs = require('fs');
const path = require('path');
const { sendLog } = require('../utils/loggingNotifier');

const logsPath = path.join(__dirname, '../data/logs.json');

function loadLogs() {
  if (fs.existsSync(logsPath)) {
    return JSON.parse(fs.readFileSync(logsPath, 'utf8'));
  }
  return {
    voiceLogs: [],
    chatLogs: [],
    channelLogs: [],
    maxLogsPerCategory: 1000
  };
}

function saveLogs(data) {
  fs.writeFileSync(logsPath, JSON.stringify(data, null, 2));
}

module.exports = {
  name: 'channelCreate',
  once: false,
  async execute(channel, client) {
    const logs = loadLogs();
    const timestamp = new Date().toISOString();

    const channelLog = {
      timestamp,
      action: 'CREATED',
      guildId: channel.guildId,
      channelId: channel.id,
      channelName: channel.name,
      channelType: channel.type,
      parent: channel.parent?.name || 'None',
      topic: channel.topic || 'None',
      nsfw: channel.nsfw || false,
      position: channel.position
    };

    logs.channelLogs.push(channelLog);

    if (logs.channelLogs.length > logs.maxLogsPerCategory) {
      logs.channelLogs = logs.channelLogs.slice(-logs.maxLogsPerCategory);
    }

    saveLogs(logs);
    console.log(`✓ Channel log recorded: ${channel.name} - CREATED`);

    // Auto-deliver channel create log if configured
    try {
      await sendLog(client, 'channel', channelLog);
    } catch (err) {
      console.error('Error auto-sending channel create log:', err.message);
    }
  },
};

// Module also handles channel delete, update events
const channelDeleteHandler = {
  name: 'channelDelete',
  once: false,
  async execute(channel, client) {
    const logs = loadLogs();
    const timestamp = new Date().toISOString();

    const channelLog = {
      timestamp,
      action: 'DELETED',
      guildId: channel.guildId,
      channelId: channel.id,
      channelName: channel.name,
      channelType: channel.type,
      parent: channel.parent?.name || 'None'
    };

    logs.channelLogs.push(channelLog);

    if (logs.channelLogs.length > logs.maxLogsPerCategory) {
      logs.channelLogs = logs.channelLogs.slice(-logs.maxLogsPerCategory);
    }

    saveLogs(logs);
    console.log(`✓ Channel log recorded: ${channel.name} - DELETED`);

    // Auto-deliver channel delete log if configured
    try {
      await sendLog(client, 'channel', channelLog);
    } catch (err) {
      console.error('Error auto-sending channel delete log:', err.message);
    }
  },
};

const channelUpdateHandler = {
  name: 'channelUpdate',
  once: false,
  async execute(oldChannel, newChannel, client) {
    const logs = loadLogs();
    const timestamp = new Date().toISOString();
    const changes = [];

    if (oldChannel.name !== newChannel.name) {
      changes.push(`name: ${oldChannel.name} → ${newChannel.name}`);
    }
    if (oldChannel.topic !== newChannel.topic) {
      changes.push(`topic: ${oldChannel.topic || 'None'} → ${newChannel.topic || 'None'}`);
    }
    if (oldChannel.nsfw !== newChannel.nsfw) {
      changes.push(`nsfw: ${oldChannel.nsfw} → ${newChannel.nsfw}`);
    }
    if (oldChannel.position !== newChannel.position) {
      changes.push(`position: ${oldChannel.position} → ${newChannel.position}`);
    }

    if (changes.length > 0) {
      const channelLog = {
        timestamp,
        action: 'UPDATED',
        guildId: newChannel.guildId,
        channelId: newChannel.id,
        channelName: newChannel.name,
        changes: changes.join(', ')
      };

      logs.channelLogs.push(channelLog);

      if (logs.channelLogs.length > logs.maxLogsPerCategory) {
        logs.channelLogs = logs.channelLogs.slice(-logs.maxLogsPerCategory);
      }

      saveLogs(logs);
      console.log(`✓ Channel log recorded: ${newChannel.name} - UPDATED`);

      // Auto-deliver channel update log if configured
      try {
        await sendLog(client, 'channel', channelLog);
      } catch (err) {
        console.error('Error auto-sending channel update log:', err.message);
      }
    }
  },
};

module.exports = {
  name: 'channelCreate',
  once: false,
  execute: module.exports.execute,
  handlers: [channelDeleteHandler, channelUpdateHandler]
};
