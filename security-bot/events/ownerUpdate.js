const ownerNotifier = require('../utils/ownerNotifier');
const fs = require('fs');
const path = require('path');

let updateInterval = null;

module.exports = {
  name: 'ready',
  once: false,
  async execute(client) {
    if (!process.env.ENABLE_OWNER_UPDATES || process.env.ENABLE_OWNER_UPDATES !== 'true') return;

    const updateIntervalMs = parseInt(process.env.OWNER_UPDATE_INTERVAL) || 300000; // 5 minutes

    console.log('📬 Owner security updates enabled');

    // Send initial update
    setTimeout(() => {
      sendSecurityUpdateToOwner(client);
    }, 5000);

    // Send updates every 5 minutes
    if (!updateInterval) {
      updateInterval = setInterval(() => {
        sendSecurityUpdateToOwner(client);
      }, updateIntervalMs);
    }
  }
};

async function sendSecurityUpdateToOwner(client) {
  try {
    const securityLogPath = path.join(__dirname, '../data/security-log.json');
    const alertsPath = path.join(__dirname, '../data/alerts.json');

    let memberJoins = 0;
    let memberLeaves = 0;
    let bans = 0;
    let activeAlerts = 0;
    let recentAlerts = [];
    let threatLevel = 'low';

    // Read security logs
    if (fs.existsSync(securityLogPath)) {
      const logs = JSON.parse(fs.readFileSync(securityLogPath, 'utf8'));
      memberJoins = logs.memberJoins ? logs.memberJoins.length : 0;
      memberLeaves = logs.memberLeaves ? logs.memberLeaves.length : 0;
      bans = logs.bans ? logs.bans.length : 0;
    }

    // Read alerts
    if (fs.existsSync(alertsPath)) {
      const alerts = JSON.parse(fs.readFileSync(alertsPath, 'utf8'));
      const unresolved = alerts.filter(a => !a.resolved);
      activeAlerts = unresolved.length;
      recentAlerts = unresolved.slice(0, 3);

      // Determine threat level
      if (activeAlerts > 5) threatLevel = 'critical';
      else if (activeAlerts > 2) threatLevel = 'high';
      else if (activeAlerts > 0) threatLevel = 'medium';
      else threatLevel = 'low';
    }

    // Send report
    const reportData = {
      threatLevel,
      activeAlerts,
      memberJoins,
      memberLeaves,
      bans,
      recentAlerts
    };

    await ownerNotifier.sendSecurityReport(client, reportData);
  } catch (error) {
    console.error('Error sending security update:', error);
  }
}
