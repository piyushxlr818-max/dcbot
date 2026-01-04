const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require('discord.js');
const fs = require('fs');
const path = require('path');

const logsPath = path.join(__dirname, '../data/logs.json');

function loadLogs() {
  if (fs.existsSync(logsPath)) {
    return JSON.parse(fs.readFileSync(logsPath, 'utf8'));
  }
  return { voiceLogs: [], chatLogs: [], channelLogs: [], maxLogsPerCategory: 1000 };
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('postlogs')
    .setDescription('Post all captured logs to #logs channel')
    .addStringOption(option =>
      option
        .setName('type')
        .setDescription('Type of logs to post')
        .setRequired(false)
        .addChoices(
          { name: 'All', value: 'all' },
          { name: 'Voice Only', value: 'voice' },
          { name: 'Chat Only', value: 'chat' },
          { name: 'Channel Only', value: 'channel' }
        )
    ),

  async execute(interaction) {
    // Only owner can use this
    if (interaction.user.id !== process.env.OWNER_ID) {
      return interaction.reply({ content: 'Only the owner can post logs.', ephemeral: true });
    }

    await interaction.deferReply({ ephemeral: true });

    const logs = loadLogs();
    const logType = interaction.options.getString('type') || 'all';

    // Find #logs channel
    let logsChannel = interaction.guild.channels.cache.find(
      ch => ch.name === 'logs' && ch.type === ChannelType.GuildText
    );

    if (!logsChannel) {
      return interaction.editReply('❌ No #logs channel found. Please create a #logs text channel first.');
    }

    let voiceLogs = logs.voiceLogs || [];
    let chatLogs = logs.chatLogs || [];
    let channelLogs = logs.channelLogs || [];

    if (logType !== 'all') {
      voiceLogs = logType === 'voice' ? voiceLogs : [];
      chatLogs = logType === 'chat' ? chatLogs : [];
      channelLogs = logType === 'channel' ? channelLogs : [];
    }

    if (voiceLogs.length === 0 && chatLogs.length === 0 && channelLogs.length === 0) {
      return interaction.editReply('📭 No logs to post.');
    }

    let postedCount = 0;

    // Post voice logs
    if (voiceLogs.length > 0) {
      for (let i = 0; i < voiceLogs.length; i += 10) {
        const chunk = voiceLogs.slice(i, i + 10);
        const embed = new EmbedBuilder()
          .setTitle('🎙️ Voice Logs')
          .setColor('#0099ff')
          .setDescription(`Showing logs ${i + 1}-${Math.min(i + 10, voiceLogs.length)} of ${voiceLogs.length}`);

        chunk.forEach((log, idx) => {
          embed.addFields({
            name: `${i + idx + 1}. ${log.username}`,
            value: `**Action:** ${log.action}\n**From:** ${log.oldChannel || 'None'}\n**To:** ${log.newChannel || 'None'}\n**Time:** ${new Date(log.timestamp).toLocaleString()}`,
            inline: false
          });
        });

        embed.setTimestamp();
        await logsChannel.send({ embeds: [embed] }).catch(() => {});
        postedCount++;
      }
    }

    // Post chat logs
    if (chatLogs.length > 0) {
      for (let i = 0; i < chatLogs.length; i += 5) {
        const chunk = chatLogs.slice(i, i + 5);
        const embed = new EmbedBuilder()
          .setTitle('💬 Chat Logs')
          .setColor('#00AA00')
          .setDescription(`Showing logs ${i + 1}-${Math.min(i + 5, chatLogs.length)} of ${chatLogs.length}`);

        chunk.forEach((log, idx) => {
          const content = log.content && log.content.length > 100 ? log.content.substring(0, 100) + '...' : log.content || 'N/A';
          embed.addFields({
            name: `${i + idx + 1}. ${log.username} in #${log.channelName}`,
            value: `**Content:** ${content}\n**Time:** ${new Date(log.timestamp).toLocaleString()}`,
            inline: false
          });
        });

        embed.setTimestamp();
        await logsChannel.send({ embeds: [embed] }).catch(() => {});
        postedCount++;
      }
    }

    // Post channel logs
    if (channelLogs.length > 0) {
      for (let i = 0; i < channelLogs.length; i += 8) {
        const chunk = channelLogs.slice(i, i + 8);
        const embed = new EmbedBuilder()
          .setTitle('📋 Channel Logs')
          .setColor('#FFA500')
          .setDescription(`Showing logs ${i + 1}-${Math.min(i + 8, channelLogs.length)} of ${channelLogs.length}`);

        chunk.forEach((log, idx) => {
          embed.addFields({
            name: `${i + idx + 1}. #${log.channelName} - ${log.action}`,
            value: `**Details:** ${log.changes || log.topic || 'N/A'}\n**Time:** ${new Date(log.timestamp).toLocaleString()}`,
            inline: false
          });
        });

        embed.setTimestamp();
        await logsChannel.send({ embeds: [embed] }).catch(() => {});
        postedCount++;
      }
    }

    await interaction.editReply(`✅ Posted **${postedCount}** message(s) to #logs\n📊 Total: **${voiceLogs.length}** voice + **${chatLogs.length}** chat + **${channelLogs.length}** channel logs`);
  }
};