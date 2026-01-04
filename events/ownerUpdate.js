const ownerNotifier = require('../utils/ownerNotifier');

let updateInterval = null;

module.exports = {
  name: 'ready',
  once: false,
  async execute(client) {
    if (!process.env.ENABLE_OWNER_UPDATES || process.env.ENABLE_OWNER_UPDATES !== 'true') return;

    const updateIntervalMs = parseInt(process.env.OWNER_UPDATE_INTERVAL) || 300000; // 5 minutes

    console.log('📬 Owner status updates enabled');

    // Send initial update
    setTimeout(() => {
      ownerNotifier.sendStatusUpdate(client, 'XLR Bot - Main Bot');
    }, 5000);

    // Send updates every 5 minutes
    if (!updateInterval) {
      updateInterval = setInterval(() => {
        ownerNotifier.sendStatusUpdate(client, 'XLR Bot - Main Bot');
      }, updateIntervalMs);
    }
  }
};
