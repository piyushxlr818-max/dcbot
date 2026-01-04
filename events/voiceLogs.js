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
  name: 'voiceStateUpdate',
  once: false,
  async execute(oldState, newState, client) {
    const logs = loadLogs();
    const timestamp = new Date().toISOString();
    
    const guildId = newState.guild.id;
    const userId = newState.member.id;
    const username = newState.member.user.username;
    const oldChannel = oldState.channel?.name || 'None';
    const newChannel = newState.channel?.name || 'None';
    const oldChannelId = oldState.channel?.id || null;
    const newChannelId = newState.channel?.id || null;

    let action = '';
    if (!oldState.channel && newState.channel) {
      action = 'JOINED';
    } else if (oldState.channel && !newState.channel) {
      action = 'LEFT';
    } else if (oldState.channel && newState.channel && oldState.channel.id !== newState.channel.id) {
      action = 'SWITCHED';
    } else if (oldState.selfMuted !== newState.selfMuted) {
      action = newState.selfMuted ? 'MUTED' : 'UNMUTED';
    } else if (oldState.selfDeafened !== newState.selfDeafened) {
      action = newState.selfDeafened ? 'DEAFENED' : 'UNDEAFENED';
    }

    if (action) {
      const voiceLog = {
        timestamp,
        guildId,
        userId,
        username,
        action,
        oldChannel,
        newChannel,
        oldChannelId,
        newChannelId,
        oldMuted: oldState.selfMuted,
        newMuted: newState.selfMuted,
        oldDeafened: oldState.selfDeafened,
        newDeafened: newState.selfDeafened
      };

      logs.voiceLogs.push(voiceLog);

      // Keep only the most recent logs
      if (logs.voiceLogs.length > logs.maxLogsPerCategory) {
        logs.voiceLogs = logs.voiceLogs.slice(-logs.maxLogsPerCategory);
      }

      saveLogs(logs);
      console.log(`✓ Voice log recorded: ${username} - ${action}`);

      // Auto-deliver voice logs if configured
      try {
        await sendLog(client, 'voice', voiceLog);
      } catch (err) {
        console.error('Error auto-sending voice log:', err.message);
      }
    }
  },
};
