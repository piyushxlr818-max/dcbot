const securityManager = require('../utils/security');

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    // Ignore bot messages
    if (message.author.bot) return;

    // Block DMs from non-trusted users
    if (message.isDMBased() && securityManager.shouldBlockDM(message.author)) {
      securityManager.logSecurityEvent('DM_ATTEMPT', message.author.id, {
        content: message.content.substring(0, 100)
      });
      return; // Silently ignore
    }

    if (!message.guild) return;

    // Check for invite links
    if (securityManager.containsInviteLink(message.content)) {
      securityManager.logSecurityEvent('INVITE_LINK_DETECTED', message.author.id, {
        channel: message.channel.name,
        content: message.content.substring(0, 100)
      });
      
      try {
        await message.delete();
        await message.reply({ 
          content: '🚫 Invite links are not allowed. Please read the server rules.', 
          allowedMentions: { repliedUser: false } 
        }).then(msg => setTimeout(() => msg.delete(), 5000));
      } catch (error) {
        console.error('Error deleting invite link message:', error);
      }
    }

    // Check for mention spam
    if (securityManager.checkMentionSpam(message)) {
      securityManager.logSecurityEvent('MENTION_SPAM', message.author.id, {
        mentions: message.mentions.users.size,
        channel: message.channel.name
      });
      
      try {
        await message.delete();
        await message.reply({ 
          content: '⚠️ Please avoid spamming mentions.', 
          allowedMentions: { repliedUser: false } 
        }).then(msg => setTimeout(() => msg.delete(), 5000));
      } catch (error) {
        console.error('Error handling mention spam:', error);
      }
    }
  }
};
