const fs = require('fs');
const path = require('path');

const securityConfigPath = path.join(__dirname, '../data/security-config.json');
const dataDir = path.join(__dirname, '../data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

function loadSecurityConfig() {
  if (fs.existsSync(securityConfigPath)) {
    return JSON.parse(fs.readFileSync(securityConfigPath, 'utf8'));
  }
  return {
    enabled: false,
    bannedWords: [],
    bannedLinks: [],
    bannedDomains: [],
    spamThreshold: 5,
    spamTimeWindow: 5000,
    autoDeleteLinks: true,
    blockAllLinks: true,
    blockImages: true,
    whitelistLinks: [],
    muteOnSpam: true,
    autoBanEnabled: true,
    autoBanViolationThreshold: 3,
    autoBanTimeWindow: 3600000,
    userViolations: {},
    userSpamCount: {},
  };
}

function saveSecurityConfig(data) {
  fs.writeFileSync(securityConfigPath, JSON.stringify(data, null, 2));
}

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    if (message.author.bot) return;
    if (!message.guild) return;

    const config = loadSecurityConfig();
    if (!config.enabled) return;

    let shouldDelete = false;
    let reason = '';

    // Initialize user violations tracking
    if (!config.userViolations) {
      config.userViolations = {};
    }
    const userId = message.author.id;
    if (!config.userViolations[userId]) {
      config.userViolations[userId] = [];
    }

    // Clean up old violations
    const now = Date.now();
    config.userViolations[userId] = config.userViolations[userId].filter(
      time => now - time < (config.autoBanTimeWindow || 3600000)
    );

    // Check for banned words
    const messageContent = message.content.toLowerCase();
    for (const word of config.bannedWords) {
      if (messageContent.includes(word.toLowerCase())) {
        shouldDelete = true;
        reason = `Contains banned word: ${word}`;
        break;
      }
    }

    // Check for links
    if (!shouldDelete && config.blockAllLinks) {
      const linkRegex = /(https?:\/\/[^\s]+|www\.[^\s]+)/gi;
      if (linkRegex.test(message.content)) {
        const urlMatch = message.content.match(linkRegex);
        const isBanned = urlMatch.some(url => {
          const isWhitelisted = config.whitelistLinks.some(white => url.includes(white));
          const isBannedDomain = config.bannedDomains.some(domain => url.includes(domain));
          return !isWhitelisted || isBannedDomain;
        });

        if (isBanned) {
          shouldDelete = true;
          reason = 'Contains unauthorized link';
        }
      }
    }

    // Check for banned specific links
    if (!shouldDelete) {
      for (const bannedLink of config.bannedLinks) {
        if (message.content.includes(bannedLink)) {
          shouldDelete = true;
          reason = `Contains banned link: ${bannedLink}`;
          break;
        }
      }
    }

    // Check for images if blocked
    if (!shouldDelete && config.blockImages && message.attachments.size > 0) {
      const hasImages = message.attachments.some(att => att.contentType.startsWith('image/'));
      if (hasImages) {
        shouldDelete = true;
        reason = 'Images are blocked in this server';
      }
    }

    // Check for spam
    if (!shouldDelete) {
      const userId = message.author.id;
      if (!config.userSpamCount[userId]) {
        config.userSpamCount[userId] = [];
      }

      const now = Date.now();
      config.userSpamCount[userId] = config.userSpamCount[userId].filter(
        time => now - time < config.spamTimeWindow
      );

      config.userSpamCount[userId].push(now);

      if (config.userSpamCount[userId].length > config.spamThreshold) {
        shouldDelete = true;
        reason = 'Spam detected';

        if (config.muteOnSpam) {
          try {
            await message.member.timeout(60000, 'Spam detected');
          } catch (e) {
            console.error('Could not mute spammer:', e);
          }
        }
      }
    }

    // Delete message if needed
    if (shouldDelete) {
      try {
        await message.delete();
        await message.author.send(`Your message was deleted: ${reason}`).catch(() => {});
        
        // Track violation for auto-ban
        if (config.autoBanEnabled) {
          config.userViolations[userId].push(Date.now());
          
          // Check if threshold reached
          if (config.userViolations[userId].length >= (config.autoBanViolationThreshold || 3)) {
            try {
              await message.guild.members.ban(userId, {
                reason: `Auto-ban: ${config.userViolations[userId].length} violations in ${(config.autoBanTimeWindow || 3600000) / 1000 / 60} minutes`
              });
              console.log(`✓ Auto-banned user ${message.author.tag} for violations`);
              
              // Notify owner
              const owner = await message.client.users.fetch(process.env.OWNER_ID).catch(() => null);
              if (owner) {
                owner.send(`🚫 **Auto-Ban Alert**\nUser: ${message.author.tag}\nReason: ${config.userViolations[userId].length} violations\nGuild: ${message.guild.name}`).catch(() => {});
              }
              
              // Reset violations after ban
              delete config.userViolations[userId];
            } catch (e) {
              console.error('Could not auto-ban user:', e);
            }
          }
        }
      } catch (e) {
        console.error('Could not delete message:', e);
      }
    }

    saveSecurityConfig(config);
  },
};
