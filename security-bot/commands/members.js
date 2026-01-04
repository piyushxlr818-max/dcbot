const { SlashCommandBuilder } = require('discord.js');
const securityMonitor = require('../utils/securityMonitor');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('members')
    .setDescription('Get detailed member activity information'),
  
  async execute(interaction, client) {
    const guild = interaction.guild;

    // Get members info
    const members = await guild.members.fetch();
    const bots = members.filter(m => m.user.bot).size;
    const humans = members.size - bots;

    const roles = members.filter(m => m.roles.cache.size > 1).size;

    // Get recent activity
    const logs = require('fs').readFileSync(require('path').join(__dirname, '../data/security-log.json'), 'utf8');
    const data = JSON.parse(logs);

    const recentJoins = data.memberJoins.slice(-10);
    const recentLeaves = data.memberLeaves.slice(-10);

    let message = `
📋 **MEMBER ACTIVITY REPORT**

👥 **Member Count:**
├─ Total: ${members.size}
├─ Humans: ${humans}
├─ Bots: ${bots}
└─ With Roles: ${roles}

🔄 **Recent Joins (Last 10):**
${recentJoins.length > 0 ? recentJoins.map((j, i) => `${i + 1}. ${j.memberTag} - ${new Date(j.timestamp).toLocaleString()}`).join('\n') : 'None'}

❌ **Recent Leaves (Last 10):**
${recentLeaves.length > 0 ? recentLeaves.map((l, i) => `${i + 1}. ${l.memberTag} - ${new Date(l.timestamp).toLocaleString()}`).join('\n') : 'None'}
`;

    await interaction.reply({ 
      content: message, 
      ephemeral: true 
    });
  }
};
