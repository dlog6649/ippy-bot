import { SlashCommandBuilder } from 'discord.js'

import type { Command } from '../../shared/types'

module.exports = {
  data: new SlashCommandBuilder()
    .setName('user')
    .setDescription('Provides information about the user.'),
  async execute(interaction) {
    await interaction.reply(
      `This command was run by ${interaction.user.username}, who joined on ${(interaction.member as any)?.joinedAt}.`,
    )
  },
} satisfies Command
