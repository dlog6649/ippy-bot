interface ActiveGame {
  id: string
  objectName: string
}

const activeGames: Record<string, ActiveGame> = {}

export const getActiveGame = (gameId: string): ActiveGame | undefined => {
  return activeGames[gameId]
}

export const setActiveGame = (gameId: string, game: ActiveGame): void => {
  activeGames[gameId] = game
}

export const deleteActiveGame = (gameId: string): void => {
  delete activeGames[gameId]
}
