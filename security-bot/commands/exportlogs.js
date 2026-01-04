const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('exportlogs')
    .setDescription('Export all member activity logs as text file'),
  
  async execute(interaction, client) {
    const logPath = path.join(__dirname, '../data/security-log.json');

    try {
      if (!fs.existsSync(logPath)) {
        return await interaction.reply({ 
          content: '📭 No logs to export.', 
          ephemeral: true 
        });
      }

      const logs = JSON.parse(fs.readFileSync(logPath, 'utf8'));
      const joinLogs = logs.memberJoins || [];
      const leaveLogs = logs.memberLeaves || [];
      const bans = logs.bans || [];

      // Generate report text
      let reportText = '═══════════════════════════════════════════════════════\n';
      reportText += '           MEMBER ACTIVITY LOG EXPORT\n';
      reportText += `           Generated: ${new Date().toLocaleString()}\n`;
      reportText += '═══════════════════════════════════════════════════════\n\n';

      // Summary
      reportText += '📊 SUMMARY\n';
      reportText += '─────────────────────────────────────────────────────\n';
      reportText += `Total Member Joins: ${joinLogs.length}\n`;
      reportText += `Total Member Leaves: ${leaveLogs.length}\n`;
      reportText += `Total Bans: ${bans.length}\n`;
      reportText += `Net Change: ${joinLogs.length - leaveLogs.length}\n\n`;

      // Join logs
      reportText += '📥 MEMBER JOINS\n';
      reportText += '─────────────────────────────────────────────────────\n';
      if (joinLogs.length > 0) {
        joinLogs.forEach((join, index) => {
          reportText += `${index + 1}. ${join.memberTag} (ID: ${join.userId})\n`;
          reportText += `   Time: ${new Date(join.timestamp).toLocaleString()}\n`;
          if (join.createdAt) {
            reportText += `   Account Created: ${new Date(join.createdAt).toLocaleString()}\n`;
          }
          reportText += '\n';
        });
      } else {
        reportText += 'No joins recorded.\n\n';
      }

      // Leave logs
      reportText += '📤 MEMBER LEAVES\n';
      reportText += '─────────────────────────────────────────────────────\n';
      if (leaveLogs.length > 0) {
        leaveLogs.forEach((leave, index) => {
          reportText += `${index + 1}. ${leave.memberTag} (ID: ${leave.userId})\n`;
          reportText += `   Time: ${new Date(leave.timestamp).toLocaleString()}\n`;
          if (leave.roles) {
            reportText += `   Roles: ${leave.roles}\n`;
          }
          reportText += '\n';
        });
      } else {
        reportText += 'No leaves recorded.\n\n';
      }

      // Ban logs
      reportText += '🚫 BAN EVENTS\n';
      reportText += '─────────────────────────────────────────────────────\n';
      if (bans.length > 0) {
        bans.forEach((ban, index) => {
          reportText += `${index + 1}. ${ban.userTag} (ID: ${ban.userId})\n`;
          reportText += `   Time: ${new Date(ban.timestamp).toLocaleString()}\n`;
          reportText += `   Reason: ${ban.reason || 'No reason provided'}\n`;
          reportText += '\n';
        });
      } else {
        reportText += 'No bans recorded.\n\n';
      }

      reportText += '═══════════════════════════════════════════════════════\n';
      reportText += `Export completed at ${new Date().toLocaleString()}\n`;

      // Create attachment
      const buffer = Buffer.from(reportText);
      const attachment = new AttachmentBuilder(buffer, { 
        name: `member-logs-${Date.now()}.txt` 
      });

      await interaction.reply({ 
        content: `✅ Exported ${joinLogs.length + leaveLogs.length + bans.length} total events`,
        files: [attachment], 
        ephemeral: true 
      });

    } catch (error) {
      console.error('Error exporting logs:', error);
      await interaction.reply({ 
        content: '❌ Error exporting logs.', 
        ephemeral: true 
      });
    }
  }
};
