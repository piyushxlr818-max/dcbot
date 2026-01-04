const securityMonitor = require('../utils/securityMonitor');

module.exports = {
  name: 'guildMemberAdd',
  async execute(member) {
    const guild = member.guild;

    // Log join
    securityMonitor.logEvent('memberJoins', {
      userId: member.user.id,
      memberTag: member.user.tag,
      guild: guild.name,
      guildId: guild.id,
      createdAt: member.user.createdAt.toISOString()
    });

    // Check if account is very new (suspicious)
    const accountAge = Date.now() - member.user.createdTimestamp;
    const dayInMs = 24 * 60 * 60 * 1000;

    if (accountAge < dayInMs) {
      securityMonitor.addAlert(
        'medium',
        'New Account Joined',
        `${member.user.tag} joined with an account less than 1 day old`,
        guild
      );
    }

    console.log(`✓ Member joined: ${member.user.tag}`);
  }
};
