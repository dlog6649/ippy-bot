"use strict"
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod }
  }
Object.defineProperty(exports, "__esModule", { value: true })
const express_1 = __importDefault(require("express"))
const discord_interactions_1 = require("discord-interactions")

const commands_js_1 = require("./commands.js")
const game_js_1 = require("./game.js")
const utils_js_1 = require("./utils.js")
const lodash_1 = __importDefault(require("lodash"))
const app = (0, express_1.default)()
const PORT = process.env.PORT || 3000
// Parse request body and verifies incoming requests using discord-interactions package
app.use(express_1.default.json({ verify: (0, utils_js_1.VerifyDiscordRequest)(process.env.PUBLIC_KEY) }))
// Store for in-progress games. In production, you'd want to use a DB
const activeGames = {}
const memberSettingTeamCountSelectId = "memberSettingTeamCountSelectId"
const memberSettingAddSelectId = "memberSettingAddSelectId"
const memberSettingDelSelectId = "memberSettingDelSelectId"
const memberSettingResetBtnId = "memberSettingResetBtnId"
const memberSettingCancelBtnId = "memberSettingCancelBtnId"
const memberSettingOkBtnId = "memberSettingOkBtnId"
const teamMakingRerollBtnId = "teamMakingRerollBtnId"
const overwatchChallengeBtnId = "overwatchChallengeBtnId"
const guilds = {}
const getGuildMembers = (id) => {
  const guild = guilds[id]
  return guild?.members ?? []
}
const setGuildMembers = (id, members) => {
  guilds[id] = {
    ...guilds[id],
    members,
  }
}
const getGuildTeamCount = (id) => {
  const guild = guilds[id]
  return guild?.teamCount ?? INITIAL_TEAM_COUNT
}
const setGuildTeamCount = (id, teamCount) => {
  guilds[id] = {
    ...guilds[id],
    teamCount,
  }
}
let tempMembers = []
const INITIAL_TEAM_COUNT = 2
let tempTeamCount = INITIAL_TEAM_COUNT
const genMemberSettingContent = (members = [], teamCount = INITIAL_TEAM_COUNT) => {
  return `팀 수는? **${teamCount}개**\n팀 멤버는? ${!members.length ? "**없음**" : membersToString(members)}`
}
const shuffleMembers = (members = []) => {
  return [...members].sort(() => Math.random() - 0.5)
}
const membersToString = (members = []) => {
  return members.map((m) => `<@${m.id}>`).join(", ")
}
const genTeam = (teamCount = INITIAL_TEAM_COUNT, members = []) => {
  if (!members.length) {
    return "아직은 멤버가 없어요!"
  }
  let adjustedTeamCount = teamCount
  if (members.length < teamCount) {
    adjustedTeamCount = members.length
  }
  if (adjustedTeamCount < 1) {
    return "팀 수가 1보다 작습니다. :("
  }
  const teamSize = Math.floor(members.length / adjustedTeamCount)
  const shuffledMembers = shuffleMembers(members)
  let remainderIdx
  const teams = [...Array(adjustedTeamCount)].map((_, i) => {
    const sliceIdx = i * teamSize
    remainderIdx = sliceIdx + teamSize
    return shuffledMembers.slice(sliceIdx, remainderIdx)
  })
  const remainderMembers = shuffledMembers.slice(remainderIdx)
  const newTeams = teams.map((team, i) => {
    const member = remainderMembers[i]
    if (!member) {
      return team
    }
    return [...team, member]
  })
  return newTeams.map((team, i) => `**${i + 1}팀:** ${membersToString(team)}`).join("\n")
}
const genTeamByTier = (teamCount = INITIAL_TEAM_COUNT, members = []) => {
  if (!members.length) {
    return "아직은 멤버가 없어요!"
  }
  let adjustedTeamCount = teamCount
  if (members.length < teamCount) {
    adjustedTeamCount = members.length
  }
  if (adjustedTeamCount < 1) {
    return "팀 수가 1보다 작습니다. :("
  }
  // 내림차순
  const sortedMembers = members.toSorted((a, b) => (memberTiers[b] ?? 0) - (memberTiers[a.id] ?? 0))
  const isEvenNum = members.length % 2 === 0
  sortedMembers.reduce((acc, cur, i) => {}, [])
  // 정렬
  const teamSize = Math.floor(members.length / adjustedTeamCount)
  const shuffledMembers = shuffleMembers(members)
  let remainderIdx
  const teams = [...Array(adjustedTeamCount)].map((_, i) => {
    const sliceIdx = i * teamSize
    remainderIdx = sliceIdx + teamSize
    return shuffledMembers.slice(sliceIdx, remainderIdx)
  })
  const remainderMembers = shuffledMembers.slice(remainderIdx)
  const newTeams = teams.map((team, i) => {
    const member = remainderMembers[i]
    if (!member) {
      return team
    }
    return [...team, member]
  })
  return newTeams.map((team, i) => `**${i + 1}팀:** ${membersToString(team)}`).join("\n")
}
const genMemberSettingResData = (members = [], reqId, teamCount = INITIAL_TEAM_COUNT) => {
  return {
    content: "현재 설정된 값이에요~\n" + genMemberSettingContent(members, teamCount),
    // flags: InteractionResponseFlags.EPHEMERAL,
    components: [
      {
        type: discord_interactions_1.MessageComponentTypes.ACTION_ROW,
        components: [
          {
            type: discord_interactions_1.MessageComponentTypes.STRING_SELECT,
            placeholder: "총 팀 수는 몇인가요??",
            custom_id: `${memberSettingTeamCountSelectId}${reqId}`,
            options: [
              // { label: "1", value: "1" },
              { label: "2", value: "2" },
              // { label: "3", value: "3" },
              // { label: "4", value: "4" },
              // { label: "5", value: "5" },
            ],
          },
        ],
      },
      {
        type: discord_interactions_1.MessageComponentTypes.ACTION_ROW,
        components: [
          {
            type: discord_interactions_1.MessageComponentTypes.USER_SELECT,
            placeholder: "유저를 선택하여 추가하십쇼!",
            custom_id: `${memberSettingAddSelectId}${reqId}`,
          },
        ],
      },
      !!members.length && {
        type: discord_interactions_1.MessageComponentTypes.ACTION_ROW,
        components: [
          {
            type: discord_interactions_1.MessageComponentTypes.STRING_SELECT,
            custom_id: `${memberSettingDelSelectId}${reqId}`,
            placeholder: "유저를 선택하여 삭제하십쇼!",
            options: members.map((m) => ({
              label: m.nick,
              value: m.id,
            })),
          },
        ],
      },
      {
        type: discord_interactions_1.MessageComponentTypes.ACTION_ROW,
        components: [
          {
            type: discord_interactions_1.MessageComponentTypes.BUTTON,
            custom_id: `${memberSettingResetBtnId}${reqId}`,
            label: "초기화",
            style: discord_interactions_1.ButtonStyleTypes.DANGER,
          },
          {
            type: discord_interactions_1.MessageComponentTypes.BUTTON,
            custom_id: `${memberSettingCancelBtnId}${reqId}`,
            label: "취소",
            style: discord_interactions_1.ButtonStyleTypes.SECONDARY,
          },
          {
            type: discord_interactions_1.MessageComponentTypes.BUTTON,
            custom_id: `${memberSettingOkBtnId}${reqId}`,
            label: "완료",
            style: discord_interactions_1.ButtonStyleTypes.SUCCESS,
          },
        ],
      },
    ].filter(Boolean),
  }
}
/**
 * Interactions endpoint URL where Discord will send HTTP requests
 */
app.post("/interactions", async function (req, res) {
  // Interaction type and data
  const { type, id, data, guild_id } = req.body
  console.log(req.body)
  const members = getGuildMembers(guild_id)
  const teamCount = getGuildTeamCount(guild_id)
  /**
   * Handle verification requests
   */
  if (type === discord_interactions_1.InteractionType.PING) {
    console.log("ping!")
    return res.send({ type: discord_interactions_1.InteractionResponseType.PONG })
  }
  /**
   * Handle slash command requests
   * See https://discord.com/developers/docs/interactions/application-commands#slash-commands
   */
  if (type === discord_interactions_1.InteractionType.APPLICATION_COMMAND) {
    const { name } = data
    // "test" command
    if (name === "test") {
      return res.send({
        type: discord_interactions_1.InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          // Fetches a random emoji to send from a helper function
          content: `${(0, utils_js_1.getRandomTarget)()} 바보~ ` + (0, utils_js_1.getRandomEmoji)(),
        },
      })
    }
    if (name === commands_js_1.teamMemberSettingCommandName) {
      tempMembers = [...members]
      tempTeamCount = teamCount
      try {
        res.send({
          type: discord_interactions_1.InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
          data: genMemberSettingResData(tempMembers, req.body.id, teamCount),
        })
      } catch (e) {
        console.log(e)
      }
    }
    if (name === commands_js_1.matchMakingCommandName) {
      try {
        res.send({
          type: discord_interactions_1.InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
          data: {
            content: genTeam(teamCount, members),
            ...(() =>
              !members.length
                ? null
                : {
                    components: [
                      {
                        type: discord_interactions_1.MessageComponentTypes.ACTION_ROW,
                        components: [
                          {
                            type: discord_interactions_1.MessageComponentTypes.BUTTON,
                            custom_id: `${teamMakingRerollBtnId}${req.body.id}`,
                            label: "다시 돌릴래!",
                            style: discord_interactions_1.ButtonStyleTypes.PRIMARY,
                          },
                        ],
                      },
                    ],
                  })(),
          },
        })
      } catch (e) {
        console.error(e)
      }
    }
  }
})
if (name === commands_js_1.challengeCommandName && id) {
  const userId = req.body.member.user.id
  // User's object choice
  const objectName = req.body.data.options[0].value
  // Create active game using message ID as the game ID
  activeGames[id] = {
    id: userId,
    objectName,
  }
  return res.send({
    type: discord_interactions_1.InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
    data: {
      content: `<@${userId}>님으로부터 오버워치 영웅 도전 신청이 들어왔습니다.`,
      components: [
        {
          type: discord_interactions_1.MessageComponentTypes.ACTION_ROW,
          components: [
            {
              type: discord_interactions_1.MessageComponentTypes.BUTTON,
              custom_id: `${overwatchChallengeBtnId}${req.body.id}`,
              label: "수락",
              style: discord_interactions_1.ButtonStyleTypes.PRIMARY,
            },
          ],
        },
      ],
    },
  })
}
// "challenge" command
if (name === "challenge" && id) {
  const userId = req.body.member.user.id
  // User's object choice
  const objectName = req.body.data.options[0].value
  // Create active game using message ID as the game ID
  activeGames[id] = {
    id: userId,
    objectName,
  }
  return res.send({
    type: discord_interactions_1.InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
    data: {
      content: `Rock papers scissors challenge from <@${userId}>`,
      components: [
        {
          type: discord_interactions_1.MessageComponentTypes.ACTION_ROW,
          components: [
            {
              type: discord_interactions_1.MessageComponentTypes.BUTTON,
              // Append the game ID to use later on
              custom_id: `accept_button_${req.body.id}`,
              label: "Accept",
              style: discord_interactions_1.ButtonStyleTypes.PRIMARY,
            },
          ],
        },
      ],
    },
  })
}
if (type === discord_interactions_1.InteractionType.MESSAGE_COMPONENT) {
  // custom_id set in payload when sending message component
  const componentId = data.custom_id
  if (componentId.startsWith(memberSettingTeamCountSelectId)) {
    const prevId = componentId.replace(memberSettingTeamCountSelectId, "")
    const teamCount = data.values[0]
    tempTeamCount = Number(teamCount)
    res.send({
      type: discord_interactions_1.InteractionResponseType.UPDATE_MESSAGE,
      data: genMemberSettingResData(tempMembers, prevId, tempTeamCount),
    })
  }
  if (componentId.startsWith(memberSettingAddSelectId)) {
    const prevId = componentId.replace(memberSettingAddSelectId, "")
    const value = data.values[0]
    const member = data.resolved.members[value]
    const user = data.resolved.users[value]
    const nick = member.nick ?? user.global_name ?? user.username ?? "noname"
    tempMembers = lodash_1.default.uniqBy(tempMembers.concat({ nick, id: user.id }), "id")
    res.send({
      type: discord_interactions_1.InteractionResponseType.UPDATE_MESSAGE,
      data: genMemberSettingResData(tempMembers, prevId, tempTeamCount),
    })
  }
  if (componentId.startsWith(memberSettingDelSelectId)) {
    const prevId = componentId.replace(memberSettingDelSelectId, "")
    const userId = data.values[0]
    tempMembers = tempMembers.filter((m) => m.id !== userId)
    res.send({
      type: discord_interactions_1.InteractionResponseType.UPDATE_MESSAGE,
      data: genMemberSettingResData(tempMembers, prevId, tempTeamCount),
    })
  }
  if (componentId.startsWith(memberSettingResetBtnId)) {
    const prevId = componentId.replace(memberSettingResetBtnId, "")
    tempMembers = []
    tempTeamCount = INITIAL_TEAM_COUNT
    try {
      res.send({
        type: discord_interactions_1.InteractionResponseType.UPDATE_MESSAGE,
        data: genMemberSettingResData(tempMembers, prevId, tempTeamCount),
      })
    } catch (err) {
      console.error("Error sending message:", err)
    }
  }
  if (componentId.startsWith(memberSettingCancelBtnId)) {
    tempMembers = []
    tempTeamCount = INITIAL_TEAM_COUNT
    try {
      await res.send({
        type: discord_interactions_1.InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          content: "팀 설정이 취소되었어요. :)",
          // flags: InteractionResponseFlags.EPHEMERAL,
        },
      })
      await (0, utils_js_1.DiscordRequest)(
        `webhooks/${process.env.APP_ID}/${req.body.token}/messages/${req.body.message.id}`,
        { method: "DELETE" },
      )
    } catch (err) {
      console.error("Error sending message:", err)
    }
  }
  if (componentId.startsWith(memberSettingOkBtnId)) {
    const newMembers = [...tempMembers]
    setGuildMembers(guild_id, newMembers)
    tempMembers = []
    const newTeamCount = tempTeamCount
    setGuildTeamCount(guild_id, newTeamCount)
    tempTeamCount = INITIAL_TEAM_COUNT
    try {
      await res.send({
        type: discord_interactions_1.InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          content: genMemberSettingContent(newMembers, newTeamCount) + "\n위의 내용으로 팀 설정이 완료되었어요! :)",
          // flags: InteractionResponseFlags.EPHEMERAL,
        },
      })
      await (0, utils_js_1.DiscordRequest)(
        `webhooks/${process.env.APP_ID}/${req.body.token}/messages/${req.body.message.id}`,
        { method: "DELETE" },
      )
    } catch (err) {
      console.error("Error sending message:", err)
    }
  }
  if (componentId.startsWith(teamMakingRerollBtnId)) {
    res.send({
      type: discord_interactions_1.InteractionResponseType.UPDATE_MESSAGE,
      data: {
        content: genTeam(teamCount, members),
      },
    })
  }
  if (componentId.startsWith("accept_button_")) {
    // get the associated game ID
    const gameId = componentId.replace("accept_button_", "")
    try {
      await res.send({
        type: discord_interactions_1.InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          // Fetches a random emoji to send from a helper function
          content: "What is your object of choice?",
          // Indicates it'll be an ephemeral message
          flags: discord_interactions_1.InteractionResponseFlags.EPHEMERAL,
          components: [
            {
              type: discord_interactions_1.MessageComponentTypes.ACTION_ROW,
              components: [
                {
                  type: discord_interactions_1.MessageComponentTypes.STRING_SELECT,
                  // Append game ID
                  custom_id: `select_choice_${gameId}`,
                  options: (0, game_js_1.getShuffledOptions)(),
                },
              ],
            },
          ],
        },
      })
      // Delete message with token in request body
      await (0, utils_js_1.DiscordRequest)(
        `webhooks/${process.env.APP_ID}/${req.body.token}/messages/${req.body.message.id}`,
        { method: "DELETE" },
      )
    } catch (err) {
      console.error("Error sending message:", err)
    }
  } else if (componentId.startsWith("select_choice_")) {
    // get the associated game ID
    const gameId = componentId.replace("select_choice_", "")
    const activeGame = activeGames[gameId]
    if (!activeGame) {
      return
    }
    // Get user ID and object choice for responding user
    const userId = req.body.member.user.id
    const objectName = data.values[0]
    // Calculate result from helper function
    const resultStr = (0, game_js_1.getResult)(activeGame, {
      id: userId,
      objectName,
    })
    // Remove game from storage
    delete activeGames[gameId]
    try {
      // Send results
      await res.send({
        type: discord_interactions_1.InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: { content: resultStr },
      })
      // Update message with token in request body
      const endpoint = `webhooks/${process.env.APP_ID}/${req.body.token}/messages/${req.body.message.id}`
      // Update ephemeral message
      await (0, utils_js_1.DiscordRequest)(endpoint, {
        method: "PATCH",
        body: {
          content: "Nice choice " + (0, utils_js_1.getRandomEmoji)(),
          components: [],
        },
      })
    } catch (err) {
      console.error("Error sending message:", err)
    }
  }
}
app.listen(PORT, () => {
  console.log("Listening on port", PORT)
})
