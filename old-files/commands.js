import "dotenv/config"
import { getRPSChoices } from "./game.js"
import * as overwatchGame from "./src/overwatch-game.js"
import { capitalize, InstallGlobalCommands } from "./utils.js"

const CommandType = {
  ChatInput: 1,
  User: 2,
  Message: 3,
}

const CommandOptionType = {
  SubCommand: 1,
  SubCommandGroup: 2,
  String: 3,
  /** Any integer between -2^53 and 2^53 */
  Integer: 4,
  Boolean: 5,
  User: 6,
  /** Includes all channel types + categories */
  Channel: 7,
  Role: 8,
  /** Includes users and roles */
  Mentionable: 9,
  /** Any double between -2^53 and 2^53 */
  Number: 10,
  /** https://discord.com/developers/docs/resources/channel#attachment-object */
  Attachment: 11,
}

// Get the game choices from game.js
function createCommandChoices() {
  const choices = getRPSChoices()
  const commandChoices = []

  for (let choice of choices) {
    commandChoices.push({
      name: capitalize(choice),
      value: choice.toLowerCase(),
    })
  }

  return commandChoices
}

// Simple test command
const TEST_COMMAND = {
  name: "test",
  description: "Basic command",
  type: CommandType.ChatInput,
}

// Command containing options
const CHALLENGE_COMMAND = {
  name: "challenge",
  description: "Challenge to a match of rock paper scissors",
  options: [
    {
      type: CommandOptionType.String,
      name: "object",
      description: "Pick your object",
      required: true,
      choices: createCommandChoices(),
    },
  ],
  type: CommandType.ChatInput,
}

export const teamMemberSettingCommandName = "팀관리"

const teamMemberRegisterCommand = {
  name: teamMemberSettingCommandName,
  description: "팀 관리를 할 수 있어요~",
  type: CommandType.ChatInput,
}

export const matchMakingCommandName = "팀짜줘"

const matchMakingCommand = {
  name: matchMakingCommandName,
  description: "알아서 팀짜주는 착한 아이",
  type: CommandType.ChatInput,
}

const matchMakingCommandUser = {
  name: matchMakingCommandName,
  type: CommandType.User,
}

export const birthdayListCommandName = "생일"

const birthdayListCommand = {
  name: birthdayListCommandName,
  description: "멤버들의 생일을 알려줘요",
  type: CommandType.ChatInput,
}

export const challengeCommandName = "도전"

const challengeCommand = {
  name: challengeCommandName,
  description: "오버워치 영웅 대전을 할 상대를 찾아요.",
  options: [
    {
      type: CommandOptionType.String,
      name: "영웅",
      description: "영웅을 선택하세요.",
      required: true,
      choices: overwatchGame.createCommandChoices(),
    },
  ],
  type: CommandType.ChatInput,
}

const ALL_COMMANDS = [
  teamMemberRegisterCommand,
  matchMakingCommand,
  matchMakingCommandUser,
  birthdayListCommand,
  challengeCommand,
]

InstallGlobalCommands(process.env.APP_ID, ALL_COMMANDS)
