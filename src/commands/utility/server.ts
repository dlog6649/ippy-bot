import { SlashCommandBuilder } from 'discord.js'

import type { Command } from '../../shared/types'

module.exports = {
  data: new SlashCommandBuilder()
    .setName('server')
    .setDescription('Provides information about the server.'),
  async execute(interaction) {
    await interaction.reply(
      `This server is ${interaction.guild?.name} and has ${interaction.guild?.memberCount} members.`,
    )
  },
} satisfies Command
