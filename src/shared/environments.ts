export const getToken = (): string => {
  return process.env.DISCORD_TOKEN ?? ''
}

export const getAppId = (): string => {
  return process.env.APP_ID ?? ''
}

export const getPublicKey = (): string => {
  return process.env.PUBLIC_KEY ?? ''
}

export const getGuildId = (): string => {
  return process.env.GUILD_ID ?? ''
}
