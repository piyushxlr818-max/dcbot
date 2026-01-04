const { Client, IntentsBitField, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Security Manager
const securityManager = require('./utils/security');

// Validate environment variables
const requiredEnvVars = ['DISCORD_TOKEN', 'CLIENT_ID'];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`❌ Missing required environment variable: ${envVar}`);
    process.exit(1);
  }
}

const client = new Client({
  intents: [
    IntentsBitField.Flags.Guilds,
    IntentsBitField.Flags.GuildMessages,
    IntentsBitField.Flags.MessageContent,
    IntentsBitField.Flags.DirectMessages,
    IntentsBitField.Flags.GuildMembers,
    IntentsBitField.Flags.GuildPresences,
  ],
});

// Initialize command collection
client.commands = new Collection();

// Load commands from the commands folder
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const filePath = path.join(commandsPath, file);
  const command = require(filePath);
  if (command.data && command.execute) {
    client.commands.set(command.data.name, command);
    console.log(`✓ Loaded command: ${command.data.name}`);
  }
}

// Load events from the events folder
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

for (const file of eventFiles) {
  const filePath = path.join(eventsPath, file);
  const event = require(filePath);
  if (event.once) {
    client.once(event.name, (...args) => event.execute(...args, client));
  } else {
    client.on(event.name, (...args) => event.execute(...args, client));
  }
  console.log(`✓ Loaded event: ${event.name}`);
  
  // Load additional handlers if they exist (for channel logs)
  if (event.handlers && Array.isArray(event.handlers)) {
    event.handlers.forEach(handler => {
      if (handler.once) {
        client.once(handler.name, (...args) => handler.execute(...args, client));
      } else {
        client.on(handler.name, (...args) => handler.execute(...args, client));
      }
      console.log(`✓ Loaded event: ${handler.name}`);
    });
  }
}

// Handle interaction commands
client.on('interactionCreate', async (interaction) => {
  // Rate limiting check
  if (process.env.RATE_LIMIT_ENABLED === 'true') {
    const rateLimitCheck = securityManager.checkRateLimit(interaction.user.id);
    if (rateLimitCheck.limited) {
      return await interaction.reply({ 
        content: `⏱️ You're using commands too frequently. Please wait ${rateLimitCheck.retryAfter} seconds.`, 
        ephemeral: true 
      });
    }
  }

  // Suspicious activity detection
  const suspicionCheck = securityManager.detectSuspiciousActivity(interaction.user, interaction.commandName);
  if (suspicionCheck.suspicious) {
    securityManager.logSecurityEvent('SUSPICIOUS_ACTIVITY', interaction.user.id, {
      severity: suspicionCheck.severity,
      reason: suspicionCheck.reason,
      command: interaction.commandName
    });
    
    if (suspicionCheck.severity === 'critical') {
      return await interaction.reply({ 
        content: '🚨 Your account has been flagged for suspicious activity.', 
        ephemeral: true 
      });
    }
  }

  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);

  if (!command) return;

  try {
    // Cooldown check
    const cooldownCheck = securityManager.checkCooldown(interaction.user.id, interaction.commandName);
    if (cooldownCheck.onCooldown) {
      return await interaction.reply({ 
        content: `⏱️ Please wait ${cooldownCheck.retryAfter}s before using this command again.`, 
        ephemeral: true 
      });
    }

    if (process.env.LOG_COMMANDS === 'true') {
      console.log(`📋 Command executed: ${interaction.commandName} by ${interaction.user.tag}`);
    }

    await command.execute(interaction);
  } catch (error) {
    console.error(`❌ Command error (${interaction.commandName}):`, error);
    await interaction.reply({ content: 'There was an error executing this command!', ephemeral: true });
  }
});

// Handle errors with security logging
client.on('error', error => {
  console.error('❌ Discord client error:', error);
  securityManager.logSecurityEvent('CLIENT_ERROR', 'system', { error: error.message });
});

client.on('warn', info => {
  console.warn('⚠️ Discord client warning:', info);
});

process.on('unhandledRejection', error => {
  console.error('❌ Unhandled promise rejection:', error);
  securityManager.logSecurityEvent('UNHANDLED_REJECTION', 'system', { error: error.message });
});

// Login to Discord
client.login(process.env.DISCORD_TOKEN);
