const securityMonitor = require('../utils/securityMonitor');

module.exports = {
  name: 'guildMemberRemove',
  async execute(member) {
    const guild = member.guild;

    // Log leave
    securityMonitor.logEvent('memberLeaves', {
      userId: member.user.id,
      memberTag: member.user.tag,
      guild: guild.name,
      guildId: guild.id,
      roles: member.roles.cache.map(r => r.name).join(', ')
    });

    console.log(`✓ Member left: ${member.user.tag}`);
  }
};
