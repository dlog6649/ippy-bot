import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js'
import type { ChatInputCommandInteraction } from 'discord.js'

import { createRPSCommandChoices } from '../../shared/games'
import { setActiveGame } from '../../shared/gameState'

import type { Command } from '../../shared/types'

const command: Command = {
  data: new SlashCommandBuilder()
    .setName('challenge')
    .setDescription('Challenge to a match of rock paper scissors')
    .addStringOption((option) =>
      option
        .setName('object')
        .setDescription('Pick your object')
        .setRequired(true)
        .addChoices(...createRPSCommandChoices()),
    ),
  async execute(interaction: ChatInputCommandInteraction) {
    const userId = interaction.user.id
    const objectName = interaction.options.getString('object')!

    setActiveGame(interaction.id, {
      id: userId,
      objectName,
    })

    const acceptBtnRow = new ActionRowBuilder<ButtonBuilder>().setComponents(
      new ButtonBuilder()
        .setCustomId(`accept_button_${interaction.id}`)
        .setLabel('Accept')
        .setStyle(ButtonStyle.Primary),
    )

    await interaction.reply({
      content: `Rock papers scissors challenge from <@${userId}>`,
      components: [acceptBtnRow],
    })
  },
}

module.exports = command
