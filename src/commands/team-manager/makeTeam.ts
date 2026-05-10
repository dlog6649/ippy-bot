import { ActionRowBuilder, ButtonBuilder, ButtonStyle, SlashCommandBuilder } from 'discord.js'

import { getGuildMembers, getGuildTeamCount } from '../../shared/guildState'
import { genTeam, genTeamByTier } from '../../shared/teamUtils'

import type { Command } from '../../shared/types'

export const teamMakingRerollBtnId = 'teamMakingRerollBtnId'
export const teamMakingTierRerollBtnId = 'teamMakingTierRerollBtnId'

module.exports = {
  data: new SlashCommandBuilder()
    .setName('팀짜줘')
    .setDescription('등록된 멤버들로 팀을 짜줘요.')
    .addBooleanOption((option) =>
      option
        .setName('밸런스')
        .setDescription('티어 기반으로 밸런스 맞게 팀을 짤까요? (기본: 랜덤)')
        .setRequired(false),
    ),
  async execute(interaction) {
    const guildId = interaction.guildId ?? ''
    const members = getGuildMembers(guildId)
    const teamCount = getGuildTeamCount(guildId)
    const useBalance = interaction.options.getBoolean('밸런스') ?? false

    const content = useBalance ? genTeamByTier(members) : genTeam(teamCount, members)

    const rerollRow =
      members.length > 0
        ? new ActionRowBuilder<ButtonBuilder>().setComponents([
            new ButtonBuilder()
              .setCustomId(`${teamMakingRerollBtnId}${interaction.id}`)
              .setLabel('🎲 다시 랜덤으로!')
              .setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
              .setCustomId(`${teamMakingTierRerollBtnId}${interaction.id}`)
              .setLabel('⚖️ 티어 밸런스로!')
              .setStyle(ButtonStyle.Success),
          ])
        : null

    await interaction.reply({
      content,
      components: rerollRow ? [rerollRow] : [],
    })
  },
} satisfies Command
