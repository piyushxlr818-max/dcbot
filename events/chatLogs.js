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
  name: 'messageCreate',
  once: false,
  async execute(message, client) {
    // Don't log bot messages
    if (message.author.bot) return;

    const logs = loadLogs();
    const timestamp = new Date().toISOString();

    const chatLog = {
      timestamp,
      guildId: message.guildId,
      channelId: message.channelId,
      channelName: message.channel.name,
      userId: message.author.id,
      username: message.author.username,
      userTag: message.author.tag,
      content: message.content.substring(0, 500), // Limit content to 500 chars
      messageId: message.id,
      attachments: message.attachments.map(att => ({
        name: att.name,
        url: att.url,
        size: att.size,
        type: att.contentType
      })),
      mentions: message.mentions.users.map(u => u.username),
      edited: message.editedTimestamp ? new Date(message.editedTimestamp).toISOString() : null,
      reaction_count: message.reactions.cache.size
    };

    logs.chatLogs.push(chatLog);

    // Keep only the most recent logs
    if (logs.chatLogs.length > logs.maxLogsPerCategory) {
      logs.chatLogs = logs.chatLogs.slice(-logs.maxLogsPerCategory);
    }

    saveLogs(logs);

    // Auto-deliver chat logs if configured
    try {
      await sendLog(client, 'chat', chatLog);
    } catch (err) {
      console.error('Error auto-sending chat log:', err.message);
    }
  },
};
