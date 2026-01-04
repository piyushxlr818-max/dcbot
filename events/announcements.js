const fs = require('fs');
const path = require('path');

const birthdaysPath = path.join(__dirname, '../data/birthdays.json');
const holidaysPath = path.join(__dirname, '../data/holidays.json');
const configPath = path.join(__dirname, '../data/announcement-config.json');

function loadBirthdays() {
  if (fs.existsSync(birthdaysPath)) {
    return JSON.parse(fs.readFileSync(birthdaysPath, 'utf8'));
  }
  return {};
}

function loadHolidays() {
  if (fs.existsSync(holidaysPath)) {
    return JSON.parse(fs.readFileSync(holidaysPath, 'utf8'));
  }
  return {};
}

function loadConfig() {
  if (fs.existsSync(configPath)) {
    return JSON.parse(fs.readFileSync(configPath, 'utf8'));
  }
  return {};
}

module.exports = {
  name: 'ready',
  once: false,
  execute(client) {
    // Check every hour for birthdays and holidays
    setInterval(async () => {
      const today = new Date();
      const monthDay = String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');

      const config = loadConfig();
      if (!config.announcementChannelId) return;

      const channel = client.channels.cache.get(config.announcementChannelId);
      if (!channel) return;

      // Check for birthdays
      const birthdays = loadBirthdays();
      Object.entries(birthdays).forEach(async ([userId, data]) => {
        if (data.date === monthDay) {
          const embed = {
            color: 0xff69b4,
            title: '🎂 Happy Birthday!',
            description: `Happy Birthday ${data.username}! 🎉`,
            image: { url: 'https://media.giphy.com/media/g9U8Nfmz7mGSB8ZKXD/giphy.gif' },
            timestamp: new Date(),
          };
          try {
            await channel.send({ embeds: [embed] });
          } catch (e) {
            console.error('Error announcing birthday:', e);
          }
        }
      });

      // Check for holidays
      const holidays = loadHolidays();
      if (holidays[monthDay]) {
        const holiday = holidays[monthDay];
        const embed = {
          color: 0xffd700,
          title: `${holiday.emoji} ${holiday.name}`,
          description: `Today is ${holiday.name}! Celebrate! 🎉`,
          image: { url: 'https://media.giphy.com/media/3o7TKG37mwYGWNMWfe/giphy.gif' },
          timestamp: new Date(),
        };
        try {
          await channel.send({ embeds: [embed] });
        } catch (e) {
          console.error('Error announcing holiday:', e);
        }
      }
    }, 3600000); // Check every hour
  },
};
