import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js'
import type { ChatInputCommandInteraction } from 'discord.js'

import { createOWCommandChoices } from '../../shared/games'
import { setActiveGame } from '../../shared/gameState'

import type { Command } from '../../shared/types'

export const overwatchChallengeBtnId = 'overwatchChallengeBtnId'

const command: Command = {
  data: new SlashCommandBuilder()
    .setName('도전')
    .setDescription('오버워치 영웅 대전을 할 상대를 찾아요.')
    .addStringOption((option) =>
      option
        .setName('영웅')
        .setDescription('영웅을 선택하세요.')
        .setRequired(true)
        .addChoices(...createOWCommandChoices()),
    ),
  async execute(interaction: ChatInputCommandInteraction) {
    const userId = interaction.user.id
    const objectName = interaction.options.getString('영웅')!

    setActiveGame(interaction.id, {
      id: userId,
      objectName,
    })

    const acceptBtnRow = new ActionRowBuilder<ButtonBuilder>().setComponents(
      new ButtonBuilder()
        .setCustomId(`${overwatchChallengeBtnId}${interaction.id}`)
        .setLabel('수락')
        .setStyle(ButtonStyle.Primary),
    )

    await interaction.reply({
      content: `<@${userId}>님으로부터 오버워치 영웅 도전 신청이 들어왔습니다.`,
      components: [acceptBtnRow],
    })
  },
}

module.exports = command
