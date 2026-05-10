const overwatchTiers = {
  GrandMaster1: 0,
  GrandMaster2: 0,
  GrandMaster3: 0,
  GrandMaster4: 0,
  GrandMaster5: 0,
  Master1: 0,
  Master2: 0,
  Master3: 0,
  Master4: 0,
  Master5: 0,
  Diamond1: 0,
  Diamond2: 0,
  Diamond3: 0,
  Diamond4: 0,
  Diamond5: 0,
  Platinum1: 0,
  Platinum2: 0,
  Platinum3: 0,
  Platinum4: 0,
  Platinum5: 0,
  Gold1: 0,
  Gold2: 0,
  Gold3: 0,
  Gold4: 0,
  Gold5: 0,
  Silver1: 0,
  Silver2: 0,
  Silver3: 0,
  Silver4: 0,
  Silver5: 0,
  Bronze1: 0,
  Bronze2: 0,
  Bronze3: 0,
  Bronze4: 0,
  Bronze5: 0,
}

export const maxScore = 50
const tierCount = Object.keys(overwatchTiers).length

const tiers = Object.keys(overwatchTiers)
  .map((key, i) => {
    const delta = maxScore / (tierCount - 1)
    return { [key]: maxScore - delta * i }
  })
  .reduce((acc, cur) => ({ ...acc, ...cur }), {})

export const memberTiers = {}
