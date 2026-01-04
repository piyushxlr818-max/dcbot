const { Client, IntentsBitField, Collection, ChannelType } = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Validate required environment variables
const requiredEnvVars = ['SECURITY_BOT_TOKEN', 'SECURITY_BOT_CLIENT_ID', 'OWNER_ID'];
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
    IntentsBitField.Flags.GuildModeration,
    IntentsBitField.Flags.GuildBans,
  ],
});

// Initialize command collection
client.commands = new Collection();
client.ownerOnly = true; // Flag for owner-only mode

// Load commands from the commands folder
const commandsPath = path.join(__dirname, 'commands');
if (fs.existsSync(commandsPath)) {
  const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

  for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const command = require(filePath);
    if (command.data && command.execute) {
      client.commands.set(command.data.name, command);
      console.log(`✓ Loaded command: ${command.data.name}`);
    }
  }
}

// Load events from the events folder
const eventsPath = path.join(__dirname, 'events');
if (fs.existsSync(eventsPath)) {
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
  }
}

// Handle interaction commands - OWNER ONLY
client.on('interactionCreate', async (interaction) => {
  // Check if user is owner
  if (interaction.user.id !== process.env.OWNER_ID) {
    if (interaction.isChatInputCommand()) {
      return await interaction.reply({ 
        content: '🔒 Only the bot owner can use commands.', 
        ephemeral: true 
      });
    }
    return;
  }

  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);

  if (!command) return;

  try {
    console.log(`📋 Owner command executed: ${interaction.commandName}`);
    await command.execute(interaction, client);
  } catch (error) {
    console.error(`❌ Command error (${interaction.commandName}):`, error);
    await interaction.reply({ 
      content: 'There was an error executing this command!', 
      ephemeral: true 
    });
  }
});

// Handle errors
client.on('error', error => {
  console.error('❌ Discord client error:', error);
});

client.on('warn', info => {
  console.warn('⚠️ Discord client warning:', info);
});

process.on('unhandledRejection', error => {
  console.error('❌ Unhandled promise rejection:', error);
});

// Login to Discord
client.login(process.env.SECURITY_BOT_TOKEN);
