import UserIds from "./UserIds.js"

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

export const memberTiers = {
  [UserIds.이피]: tiers["Platinum3"],
  [UserIds.밍키]: tiers["Silver1"],
  [UserIds.벨로]: tiers["Silver4"],
  [UserIds.쭈니]: tiers["Silver2"],
  [UserIds.JW]: tiers["Silver2"],
  [UserIds.나나]: tiers["Bronze5"],
  [UserIds.망구]: tiers["Master2"],
  [UserIds.뱅뱅]: tiers["Platinum5"],
  [UserIds.죽고]: tiers["Bronze3"],
  [UserIds.영딜]: tiers["Gold1"],
  [UserIds.치먹스]: tiers["Silver1"],
  [UserIds.일리]: tiers["Gold3"],
  [UserIds.메론빵]: tiers["Silver4"],
  [UserIds.하닝]: tiers["Silver1"],
  [UserIds.쩡콩]: tiers["Gold3"],
  [UserIds.뚜링]: tiers["Diamond5"],
}
