module.exports = {
  name: 'ready',
  once: true,
  execute(client) {
    console.log(`\n✓ Security Bot logged in as ${client.user.tag}`);
    console.log(`✓ Owner-only mode enabled`);
    console.log(`✓ Monitoring ${client.guilds.cache.size} guild(s)`);
    console.log(`✓ Bot is online and ready\n`);

    // Set status
    client.user.setStatus('online');
    client.user.setActivity('🛡️ Server Security', { type: 'WATCHING' });
  }
};
