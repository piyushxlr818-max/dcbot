const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const securityMonitor = require('../utils/securityMonitor');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('status')
    .setDescription('Get comprehensive security status of the server'),
  
  async execute(interaction, client) {
    const guild = interaction.guild;

    const embed = new EmbedBuilder()
      .setColor('#0099ff')
      .setTitle('🛡️ Security Status Report')
      .setThumbnail(guild.iconURL({ dynamic: true }));

    const overview = securityMonitor.getSecurityOverview(guild);
    const threatLevel = securityMonitor.getThreatLevel(guild);
    const activity = securityMonitor.analyzeMemberActivity(guild);

    const threatEmoji = {
      critical: '🔴',
      high: '🟠',
      medium: '🟡',
      low: '🟢'
    };

    embed.addFields(
      { name: '📊 Server Info', value: `**Guild:** ${guild.name}\n**Members:** ${guild.memberCount}\n**Roles:** ${guild.roles.cache.size}\n**Channels:** ${guild.channels.cache.size}`, inline: false },
      { name: `${threatEmoji[threatLevel]} Threat Level`, value: threatLevel.toUpperCase(), inline: true },
      { name: '🔔 Active Alerts', value: overview.stats.activeAlerts.toString(), inline: true },
      { name: '⏰ Recent Activity (1 Hour)', value: `**Joins:** ${activity.joinsLastHour}\n**Leaves:** ${activity.leavesLastHour}`, inline: false }
    );

    if (activity.suspicious) {
      embed.addFields(
        { name: '⚠️ Alert', value: 'Suspicious activity detected!', inline: false }
      );
    }

    if (overview.alerts.length > 0) {
      const alertText = overview.alerts
        .slice(0, 5)
        .map(a => `**[${a.severity.toUpperCase()}]** ${a.title}`)
        .join('\n');

      embed.addFields(
        { name: '🚨 Active Alerts', value: alertText || 'None', inline: false }
      );
    }

    embed.setFooter({ text: 'Security Bot | Owner Only', iconURL: client.user.avatarURL() });
    embed.setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
