const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('activityreport')
    .setDescription('Get detailed member activity report'),
  
  async execute(interaction, client) {
    const logPath = path.join(__dirname, '../data/security-log.json');

    try {
      if (!fs.existsSync(logPath)) {
        return await interaction.reply({ 
          content: '📭 No activity logs found yet.', 
          ephemeral: true 
        });
      }

      const logs = JSON.parse(fs.readFileSync(logPath, 'utf8'));
      const joinLogs = logs.memberJoins || [];
      const leaveLogs = logs.memberLeaves || [];
      const bans = logs.bans || [];

      // Calculate statistics
      const now = Date.now();
      const oneHourAgo = now - (60 * 60 * 1000);
      const oneDayAgo = now - (24 * 60 * 60 * 1000);
      const oneWeekAgo = now - (7 * 24 * 60 * 60 * 1000);

      const joinsLastHour = joinLogs.filter(j => new Date(j.timestamp).getTime() > oneHourAgo).length;
      const joinsLastDay = joinLogs.filter(j => new Date(j.timestamp).getTime() > oneDayAgo).length;
      const joinsLastWeek = joinLogs.filter(j => new Date(j.timestamp).getTime() > oneWeekAgo).length;

      const leavesLastHour = leaveLogs.filter(l => new Date(l.timestamp).getTime() > oneHourAgo).length;
      const leavesLastDay = leaveLogs.filter(l => new Date(l.timestamp).getTime() > oneDayAgo).length;
      const leavesLastWeek = leaveLogs.filter(l => new Date(l.timestamp).getTime() > oneWeekAgo).length;

      const bansLastDay = bans.filter(b => new Date(b.timestamp).getTime() > oneDayAgo).length;
      const bansLastWeek = bans.filter(b => new Date(b.timestamp).getTime() > oneWeekAgo).length;

      // Net change
      const netLastHour = joinsLastHour - leavesLastHour;
      const netLastDay = joinsLastDay - leavesLastDay;
      const netLastWeek = joinsLastWeek - leavesLastWeek;

      const embed = new EmbedBuilder()
        .setColor('#0099ff')
        .setTitle('📊 Member Activity Report')
        .setThumbnail(client.user.avatarURL());

      embed.addFields(
        {
          name: '📥 JOINS',
          value: `Last Hour: ${joinsLastHour}\nLast Day: ${joinsLastDay}\nLast Week: ${joinsLastWeek}\nTotal: ${joinLogs.length}`,
          inline: true
        },
        {
          name: '📤 LEAVES',
          value: `Last Hour: ${leavesLastHour}\nLast Day: ${leavesLastDay}\nLast Week: ${leavesLastWeek}\nTotal: ${leaveLogs.length}`,
          inline: true
        },
        {
          name: '🚫 BANS',
          value: `Last Day: ${bansLastDay}\nLast Week: ${bansLastWeek}\nTotal: ${bans.length}`,
          inline: true
        },
        {
          name: '📈 NET CHANGE',
          value: `Last Hour: ${netLastHour > 0 ? '📈 +' : '📉 '}${netLastHour}\nLast Day: ${netLastDay > 0 ? '📈 +' : '📉 '}${netLastDay}\nLast Week: ${netLastWeek > 0 ? '📈 +' : '📉 '}${netLastWeek}`,
          inline: true
        }
      );

      // Add recent activity
      const recentJoins = joinLogs.slice(-3).reverse();
      const recentLeaves = leaveLogs.slice(-3).reverse();

      let recentJoinsText = recentJoins.map((j, i) => 
        `${i + 1}. ${j.memberTag} (${new Date(j.timestamp).toLocaleString()})`
      ).join('\n') || 'None';

      let recentLeavesText = recentLeaves.map((l, i) => 
        `${i + 1}. ${l.memberTag} (${new Date(l.timestamp).toLocaleString()})`
      ).join('\n') || 'None';

      embed.addFields(
        { name: 'Last 3 Joins', value: recentJoinsText, inline: true },
        { name: 'Last 3 Leaves', value: recentLeavesText, inline: true }
      );

      embed.setFooter({ text: 'Security Bot | Activity Report', iconURL: client.user.avatarURL() });
      embed.setTimestamp();

      await interaction.reply({ embeds: [embed], ephemeral: true });

    } catch (error) {
      console.error('Error generating report:', error);
      await interaction.reply({ 
        content: '❌ Error generating activity report.', 
        ephemeral: true 
      });
    }
  }
};
