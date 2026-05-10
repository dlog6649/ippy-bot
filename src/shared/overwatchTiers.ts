import { UserIds } from "./userIds"

/** 최대 티어 점수 */
export const MAX_TIER_SCORE = 50

const overwatchTierKeys = [
  "GrandMaster1",
  "GrandMaster2",
  "GrandMaster3",
  "GrandMaster4",
  "GrandMaster5",
  "Master1",
  "Master2",
  "Master3",
  "Master4",
  "Master5",
  "Diamond1",
  "Diamond2",
  "Diamond3",
  "Diamond4",
  "Diamond5",
  "Platinum1",
  "Platinum2",
  "Platinum3",
  "Platinum4",
  "Platinum5",
  "Gold1",
  "Gold2",
  "Gold3",
  "Gold4",
  "Gold5",
  "Silver1",
  "Silver2",
  "Silver3",
  "Silver4",
  "Silver5",
  "Bronze1",
  "Bronze2",
  "Bronze3",
  "Bronze4",
  "Bronze5",
] as const

export type OverwatchTierKey = (typeof overwatchTierKeys)[number]

const tierCount = overwatchTierKeys.length

/** 티어 이름 → 점수 매핑 (GrandMaster1 = 50, Bronze5 = 0) */
export const tiers: Record<OverwatchTierKey, number> = overwatchTierKeys.reduce(
  (acc, key, i) => {
    const delta = MAX_TIER_SCORE / (tierCount - 1)
    acc[key] = MAX_TIER_SCORE - delta * i
    return acc
  },
  {} as Record<OverwatchTierKey, number>,
)

/** 유저 ID → 오버워치 티어 점수 매핑 */
export const memberTiers: Record<string, number> = {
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
