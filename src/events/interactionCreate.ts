import { Events, ActionRowBuilder, StringSelectMenuBuilder, Interaction } from 'discord.js'

import { uniqBy } from 'lodash-es'

import { teamMakingRerollBtnId, teamMakingTierRerollBtnId } from '../commands/team-manager/makeTeam'
import {
  buildManagementComponents,
  memberSettingTeamCountSelectId,
  memberSettingAddSelectId,
  memberSettingDelSelectId,
  memberSettingResetBtnId,
  memberSettingCancelBtnId,
  memberSettingOkBtnId,
} from '../commands/team-manager/management'
import { overwatchChallengeBtnId } from '../commands/utility/overwatchChallenge'
import {
  getShuffledRPSOptions,
  getRPSResult,
  getShuffledOWOptions,
  getOWResult,
} from '../shared/games'
import { getActiveGame, deleteActiveGame } from '../shared/gameState'
import {
  getGuildMembers,
  getGuildTeamCount,
  setGuildMembers,
  setGuildTeamCount,
  INITIAL_TEAM_COUNT,
  type Member,
} from '../shared/guildState'
import { genTeam, genTeamByTier, genMemberSettingContent } from '../shared/teamUtils'

// 팀관리 세션 임시 상태 (interaction ID 기반)
const sessions: Record<string, { members: Member[]; teamCount: number }> = {}

const getSession = (prevId: string, guildId: string) => {
  if (!sessions[prevId]) {
    sessions[prevId] = {
      members: [...getGuildMembers(guildId)],
      teamCount: getGuildTeamCount(guildId),
    }
  }
  return sessions[prevId]
}

const deleteSession = (prevId: string) => {
  delete sessions[prevId]
}

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction: Interaction) {
    // ─── Slash Command ────────────────────────────────────────────────────────
    if (interaction.isChatInputCommand()) {
      const command = interaction.client.commands.get(interaction.commandName)
      if (!command) {
        console.error(`No command matching ${interaction.commandName} was found.`)
        return
      }
      try {
        await command.execute(interaction)
      } catch (error) {
        console.error(error)
        const msg = { content: '명령 실행 중 오류가 발생했어요!', ephemeral: true }
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(msg)
        } else {
          await interaction.reply(msg)
        }
      }
      return
    }

    // ─── Message Component ────────────────────────────────────────────────────
    if (interaction.isMessageComponent()) {
      const componentId = interaction.customId
      const guildId = interaction.guildId ?? ''

      // ── 팀관리: 팀 수 변경 ──────────────────────────────────────────────────
      if (componentId.startsWith(memberSettingTeamCountSelectId)) {
        if (!interaction.isStringSelectMenu()) {
          return
        }
        const prevId = componentId.replace(memberSettingTeamCountSelectId, '')
        const session = getSession(prevId, guildId)
        const teamCountVal = interaction.values[0]
        if (!teamCountVal) {
          return
        }
        session.teamCount = Number(teamCountVal)

        await interaction.update({
          content:
            '현재 설정된 값이에요~\n' + genMemberSettingContent(session.members, session.teamCount),
          components: buildManagementComponents(session.members, prevId, session.teamCount),
        })
        return
      }

      // ── 팀관리: 멤버 추가 ───────────────────────────────────────────────────
      if (componentId.startsWith(memberSettingAddSelectId)) {
        if (!interaction.isUserSelectMenu()) {
          return
        }
        const prevId = componentId.replace(memberSettingAddSelectId, '')
        const session = getSession(prevId, guildId)

        const userId = interaction.values[0]
        if (!userId) {
          return
        }
        const resolvedMember = interaction.members.get(userId)
        const resolvedUser = interaction.users.get(userId)

        const nick =
          (resolvedMember && 'nick' in resolvedMember ? resolvedMember.nick : null) ??
          resolvedUser?.globalName ??
          resolvedUser?.username ??
          'noname'

        session.members = uniqBy(session.members.concat({ nick, id: userId }), 'id')

        await interaction.update({
          content:
            '현재 설정된 값이에요~\n' + genMemberSettingContent(session.members, session.teamCount),
          components: buildManagementComponents(session.members, prevId, session.teamCount),
        })
        return
      }

      // ── 팀관리: 멤버 삭제 ───────────────────────────────────────────────────
      if (componentId.startsWith(memberSettingDelSelectId)) {
        if (!interaction.isStringSelectMenu()) {
          return
        }
        const prevId = componentId.replace(memberSettingDelSelectId, '')
        const session = getSession(prevId, guildId)

        const userId = interaction.values[0]
        if (!userId) {
          return
        }
        session.members = session.members.filter((m) => m.id !== userId)

        await interaction.update({
          content:
            '현재 설정된 값이에요~\n' + genMemberSettingContent(session.members, session.teamCount),
          components: buildManagementComponents(session.members, prevId, session.teamCount),
        })
        return
      }

      // ── 팀관리: 초기화 ──────────────────────────────────────────────────────
      if (componentId.startsWith(memberSettingResetBtnId)) {
        if (!interaction.isButton()) {
          return
        }
        const prevId = componentId.replace(memberSettingResetBtnId, '')
        const session = getSession(prevId, guildId)
        session.members = []
        session.teamCount = INITIAL_TEAM_COUNT

        await interaction.update({
          content:
            '현재 설정된 값이에요~\n' + genMemberSettingContent(session.members, session.teamCount),
          components: buildManagementComponents(session.members, prevId, session.teamCount),
        })
        return
      }

      // ── 팀관리: 취소 ────────────────────────────────────────────────────────
      if (componentId.startsWith(memberSettingCancelBtnId)) {
        if (!interaction.isButton()) {
          return
        }
        const prevId = componentId.replace(memberSettingCancelBtnId, '')
        deleteSession(prevId)

        await interaction.update({
          content: '팀 설정이 취소되었어요. :)',
          components: [],
        })
        return
      }

      // ── 팀관리: 완료 ────────────────────────────────────────────────────────
      if (componentId.startsWith(memberSettingOkBtnId)) {
        if (!interaction.isButton()) {
          return
        }
        const prevId = componentId.replace(memberSettingOkBtnId, '')
        const session = getSession(prevId, guildId)

        setGuildMembers(guildId, session.members)
        setGuildTeamCount(guildId, session.teamCount)
        deleteSession(prevId)

        await interaction.update({
          content:
            genMemberSettingContent(session.members, session.teamCount) +
            '\n위의 내용으로 팀 설정이 완료되었어요! :)',
          components: [],
        })
        return
      }

      // ── 팀짜줘: 랜덤 다시 뽑기 ─────────────────────────────────────────────
      if (componentId.startsWith(teamMakingRerollBtnId)) {
        if (!interaction.isButton()) {
          return
        }
        const members = getGuildMembers(guildId)
        const teamCount = getGuildTeamCount(guildId)

        await interaction.update({
          content: genTeam(teamCount, members),
        })
        return
      }

      // ── 팀짜줘: 티어 밸런스 다시 뽑기 ──────────────────────────────────────
      if (componentId.startsWith(teamMakingTierRerollBtnId)) {
        if (!interaction.isButton()) {
          return
        }
        const members = getGuildMembers(guildId)

        await interaction.update({
          content: genTeamByTier(members),
        })
        return
      }

      // ── 가위바위보: 수락 ──────────────────────────────────────────────────
      if (componentId.startsWith('accept_button_')) {
        if (!interaction.isButton()) {
          return
        }
        const gameId = componentId.replace('accept_button_', '')

        const selectRow = new ActionRowBuilder<StringSelectMenuBuilder>().setComponents(
          new StringSelectMenuBuilder()
            .setCustomId(`select_choice_${gameId}`)
            .setOptions(getShuffledRPSOptions()),
        )

        await interaction.reply({
          content: 'What is your object of choice?',
          ephemeral: true,
          components: [selectRow],
        })

        try {
          await interaction.message.delete()
        } catch (e) {
          console.error('Failed to delete original message', e)
        }
        return
      }

      // ── 가위바위보: 선택 완료 ─────────────────────────────────────────────
      if (componentId.startsWith('select_choice_')) {
        if (!interaction.isStringSelectMenu()) {
          return
        }
        const gameId = componentId.replace('select_choice_', '')
        const activeGame = getActiveGame(gameId)
        if (!activeGame) {
          await interaction.update({
            content: 'Game not found or already finished.',
            components: [],
          })
          return
        }

        const userId = interaction.user.id
        const objectName = interaction.values[0]!
        const resultStr = getRPSResult(activeGame, { id: userId, objectName })
        deleteActiveGame(gameId)

        await interaction.update({ content: 'Nice choice!', components: [] })
        await interaction.followUp({ content: resultStr, ephemeral: false })
        return
      }

      // ── 오버워치 대전: 수락 ─────────────────────────────────────────────
      if (componentId.startsWith(overwatchChallengeBtnId)) {
        if (!interaction.isButton()) {
          return
        }
        const gameId = componentId.replace(overwatchChallengeBtnId, '')

        const selectRow = new ActionRowBuilder<StringSelectMenuBuilder>().setComponents(
          new StringSelectMenuBuilder()
            .setCustomId(`overwatch_select_choice_${gameId}`)
            .setOptions(getShuffledOWOptions()),
        )

        await interaction.reply({
          content: '상대할 영웅을 선택하세요.',
          ephemeral: true,
          components: [selectRow],
        })

        try {
          await interaction.message.delete()
        } catch (e) {
          console.error('Failed to delete original message', e)
        }
        return
      }

      // ── 오버워치 대전: 선택 완료 ─────────────────────────────────────────────
      if (componentId.startsWith('overwatch_select_choice_')) {
        if (!interaction.isStringSelectMenu()) {
          return
        }
        const gameId = componentId.replace('overwatch_select_choice_', '')
        const activeGame = getActiveGame(gameId)
        if (!activeGame) {
          await interaction.update({ content: '게임이 없거나 이미 끝났습니다.', components: [] })
          return
        }

        const userId = interaction.user.id
        const objectName = interaction.values[0]!
        const resultStr = getOWResult(activeGame, { id: userId, objectName })
        deleteActiveGame(gameId)

        await interaction.update({ content: '좋은 선택입니다!', components: [] })
        await interaction.followUp({ content: resultStr, ephemeral: false })
        return
      }
    }
  },
}
