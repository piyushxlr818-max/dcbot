const securityMonitor = require('../utils/securityMonitor');

module.exports = {
  name: 'guildBanAdd',
  async execute(ban) {
    const guild = ban.guild;

    // Log ban
    securityMonitor.logEvent('bans', {
      userId: ban.user.id,
      userTag: ban.user.tag,
      guild: guild.name,
      guildId: guild.id,
      reason: ban.reason || 'No reason provided'
    });

    // Create alert for new ban
    if (ban.reason && ban.reason.toLowerCase().includes('spam')) {
      securityMonitor.addAlert(
        'high',
        'Spam Ban',
        `User ${ban.user.tag} was banned for spam`,
        guild
      );
    }

    console.log(`✓ Member banned: ${ban.user.tag}`);
  }
};
