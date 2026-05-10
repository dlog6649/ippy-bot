interface GameResultInput {
  id: string
  objectName: string
}

interface GameResult {
  win: GameResultInput
  lose: GameResultInput
  verb: string
}

// ----------------------------------------------------
// Rock Paper Scissors (RPS) Game Logic
// ----------------------------------------------------

const RPSChoices: Record<string, Record<string, string>> = {
  rock: {
    description: 'sedimentary, igneous, or perhaps even metamorphic',
    virus: 'outwaits',
    computer: 'smashes',
    scissors: 'crushes',
  },
  cowboy: {
    description: 'yeehaw~',
    scissors: 'puts away',
    wumpus: 'lassos',
    rock: 'steel-toe kicks',
  },
  scissors: {
    description: 'careful ! sharp ! edges !!',
    paper: 'cuts',
    computer: 'cuts cord of',
    virus: 'cuts DNA of',
  },
  virus: {
    description: 'genetic mutation, malware, or something inbetween',
    cowboy: 'infects',
    computer: 'corrupts',
    wumpus: 'infects',
  },
  computer: {
    description: 'beep boop beep bzzrrhggggg',
    cowboy: 'overwhelms',
    paper: 'uninstalls firmware for',
    wumpus: 'deletes assets for',
  },
  wumpus: {
    description: 'the purple Discord fella',
    paper: 'draws picture on',
    rock: 'paints cute face on',
    scissors: 'admires own reflection in',
  },
  paper: {
    description: 'versatile and iconic',
    virus: 'ignores',
    cowboy: 'gives papercut to',
    rock: 'covers',
  },
}

export function getRPSChoices() {
  return Object.keys(RPSChoices)
}

export function getShuffledRPSOptions() {
  const allChoices = getRPSChoices()
  const options = []

  for (const c of allChoices) {
    options.push({
      label: c.charAt(0).toUpperCase() + c.slice(1),
      value: c.toLowerCase(),
      description: RPSChoices[c]!['description'],
    })
  }

  return options.sort(() => Math.random() - 0.5)
}

export function createRPSCommandChoices() {
  const choices = getRPSChoices()
  return choices.map((choice) => ({
    name: choice.charAt(0).toUpperCase() + choice.slice(1),
    value: choice.toLowerCase(),
  }))
}

export function getRPSResult(p1: GameResultInput, p2: GameResultInput): string {
  let gameResult: GameResult

  if (RPSChoices[p1.objectName] && RPSChoices[p1.objectName]![p2.objectName]) {
    gameResult = {
      win: p1,
      lose: p2,
      verb: RPSChoices[p1.objectName]![p2.objectName]!,
    }
  } else if (RPSChoices[p2.objectName] && RPSChoices[p2.objectName]![p1.objectName]) {
    gameResult = {
      win: p2,
      lose: p1,
      verb: RPSChoices[p2.objectName]![p1.objectName]!,
    }
  } else {
    gameResult = { win: p1, lose: p2, verb: 'tie' }
  }

  return formatResult(gameResult)
}

// ----------------------------------------------------
// Overwatch Challenge Game Logic
// ----------------------------------------------------

const OWChoices: Record<string, Record<string, string>> = {
  ['둠피스트']: {
    description: 'sedimentary, igneous, or perhaps even metamorphic',
    virus: 'outwaits',
    computer: 'smashes',
    scissors: 'crushes',
  },
  ['솜브라']: {
    description: 'yeehaw~',
    scissors: 'puts away',
    wumpus: 'lassos',
    rock: 'steel-toe kicks',
  },
  ['라인하르트']: {
    description: 'careful ! sharp ! edges !!',
    paper: 'cuts',
    computer: 'cuts cord of',
    virus: 'cuts DNA of',
  },
  ['위도우메이커']: {
    description: 'genetic mutation, malware, or something inbetween',
    cowboy: 'infects',
    computer: 'corrupts',
    wumpus: 'infects',
  },
  ['윈스턴']: {
    description: 'beep boop beep bzzrrhggggg',
    cowboy: 'overwhelms',
    paper: 'uninstalls firmware for',
    wumpus: 'deletes assets for',
  },
  ['바스티온']: {
    description: 'the purple Discord fella',
    paper: 'draws picture on',
    rock: 'paints cute face on',
    scissors: 'admires own reflection in',
  },
  ['겐지']: {
    description: 'versatile and iconic',
    virus: 'ignores',
    cowboy: 'gives papercut to',
    rock: 'covers',
  },
}

export function getOWChoices() {
  return Object.keys(OWChoices)
}

export function getShuffledOWOptions() {
  const allChoices = getOWChoices()
  const options = []

  for (const c of allChoices) {
    options.push({
      label: c, // Korean names don't need capitalization
      value: c.toLowerCase(),
      description: OWChoices[c]!['description'],
    })
  }

  return options.sort(() => Math.random() - 0.5)
}

export function createOWCommandChoices() {
  const choices = getOWChoices()
  return choices.map((choice) => ({
    name: choice,
    value: choice.toLowerCase(),
  }))
}

export function getOWResult(p1: GameResultInput, p2: GameResultInput): string {
  let gameResult: GameResult

  if (OWChoices[p1.objectName] && OWChoices[p1.objectName]![p2.objectName]) {
    gameResult = {
      win: p1,
      lose: p2,
      verb: OWChoices[p1.objectName]![p2.objectName]!,
    }
  } else if (OWChoices[p2.objectName] && OWChoices[p2.objectName]![p1.objectName]) {
    gameResult = {
      win: p2,
      lose: p1,
      verb: OWChoices[p2.objectName]![p1.objectName]!,
    }
  } else {
    gameResult = { win: p1, lose: p2, verb: 'tie' }
  }

  return formatResult(gameResult)
}

// ----------------------------------------------------
// Common Formatting
// ----------------------------------------------------

function formatResult(result: GameResult): string {
  const { win, lose, verb } = result
  return verb === 'tie'
    ? `<@${win.id}> and <@${lose.id}> draw with **${win.objectName}**`
    : `<@${win.id}>'s **${win.objectName}** ${verb} <@${lose.id}>'s **${lose.objectName}**`
}
