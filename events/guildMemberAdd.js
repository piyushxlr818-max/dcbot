module.exports = {
  name: 'guildMemberAdd',
  async execute(member) {
    console.log(`${member.user.tag} joined the server`);
    // Add welcome message logic here
  },
};
