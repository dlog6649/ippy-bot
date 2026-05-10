export interface Member {
  id: string
  nick: string
}

interface GuildState {
  members: Member[]
  teamCount: number
}

const INITIAL_TEAM_COUNT = 2

const guilds: Record<string, GuildState> = {}

export const getGuildMembers = (guildId: string): Member[] => {
  return guilds[guildId]?.members ?? []
}

export const setGuildMembers = (guildId: string, members: Member[]): void => {
  guilds[guildId] = { ...guilds[guildId], members }
}

export const getGuildTeamCount = (guildId: string): number => {
  return guilds[guildId]?.teamCount ?? INITIAL_TEAM_COUNT
}

export const setGuildTeamCount = (guildId: string, teamCount: number): void => {
  guilds[guildId] = { ...guilds[guildId], teamCount }
}

export { INITIAL_TEAM_COUNT }
