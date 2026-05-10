import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  SlashCommandBuilder,
  StringSelectMenuBuilder,
  UserSelectMenuBuilder,
} from "discord.js"

import { getGuildMembers, getGuildTeamCount, INITIAL_TEAM_COUNT } from "../../shared/guildState"
import { genMemberSettingContent } from "../../shared/teamUtils"
import type { Command } from "../../shared/types"

export const memberSettingTeamCountSelectId = "memberSettingTeamCountSelectId"
export const memberSettingAddSelectId = "memberSettingAddSelectId"
export const memberSettingDelSelectId = "memberSettingDelSelectId"
export const memberSettingResetBtnId = "memberSettingResetBtnId"
export const memberSettingCancelBtnId = "memberSettingCancelBtnId"
export const memberSettingOkBtnId = "memberSettingOkBtnId"

/** 팀관리 UI 컴포넌트 생성 */
export const buildManagementComponents = (
  members: { id: string; nick: string }[],
  interactionId: string,
  teamCount: number,
) => {
  const teamCountSelectRow = new ActionRowBuilder<StringSelectMenuBuilder>().setComponents(
    new StringSelectMenuBuilder()
      .setCustomId(`${memberSettingTeamCountSelectId}${interactionId}`)
      .setPlaceholder("만들어질 팀 개수는 몇인가요?")
      .setOptions([{ label: "2", value: "2" }]),
  )

  const userSelectRow = new ActionRowBuilder<UserSelectMenuBuilder>().setComponents(
    new UserSelectMenuBuilder()
      .setCustomId(`${memberSettingAddSelectId}${interactionId}`)
      .setPlaceholder("유저를 선택하여 추가해주세요."),
  )

  const btnsRow = new ActionRowBuilder<ButtonBuilder>().setComponents([
    new ButtonBuilder()
      .setCustomId(`${memberSettingResetBtnId}${interactionId}`)
      .setLabel("초기화")
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setCustomId(`${memberSettingCancelBtnId}${interactionId}`)
      .setLabel("취소")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`${memberSettingOkBtnId}${interactionId}`)
      .setLabel("완료")
      .setStyle(ButtonStyle.Success),
  ])

  const rows: ActionRowBuilder<StringSelectMenuBuilder | UserSelectMenuBuilder | ButtonBuilder>[] = [
    teamCountSelectRow,
    userSelectRow,
  ]

  if (members.length > 0) {
    const delSelectRow = new ActionRowBuilder<StringSelectMenuBuilder>().setComponents(
      new StringSelectMenuBuilder()
        .setCustomId(`${memberSettingDelSelectId}${interactionId}`)
        .setPlaceholder("유저를 선택하여 삭제하십쇼!")
        .setOptions(members.map((m) => ({ label: m.nick, value: m.id }))),
    )
    rows.push(delSelectRow)
  }

  rows.push(btnsRow)
  return rows
}

module.exports = {
  data: new SlashCommandBuilder().setName("팀관리").setDescription("팀을 꾸리기 위한 설정을 해요."),
  async execute(interaction) {
    const guildId = interaction.guildId ?? ""
    const members = getGuildMembers(guildId)
    const teamCount = getGuildTeamCount(guildId)

    const content = "현재 설정된 값이에요~\n" + genMemberSettingContent(members, teamCount)
    const components = buildManagementComponents(members, interaction.id, teamCount)

    await interaction.reply({ content, components })
  },
} satisfies Command
