import { memberTiers, MAX_TIER_SCORE } from './overwatchTiers'

import type { Member } from './guildState'

/**
 * DP 기반 팀 밸런싱 알고리즘
 * 두 팀의 티어 점수 합이 최대한 같아지도록 팀을 나눔
 * 반환값: [team1Members, team2Members]
 */
export const divideTeamByTier = (members: Member[]): [Member[], Member[]] => {
  const n = members.length
  if (n === 0) {
    return [[], []]
  }
  if (n === 1) {
    return [members, []]
  }

  const half = Math.floor(n / 2)
  const maxTotalScore = half * MAX_TIER_SCORE

  // dp[j][k] = j명을 골랐을 때 총 점수가 k인 경우가 가능한가?
  const dp: boolean[][] = Array.from({ length: half + 1 }, () =>
    new Array(maxTotalScore + 1).fill(false),
  )
  dp[0]![0] = true

  for (let i = 0; i < n; i++) {
    const score = Math.round(memberTiers[members[i]!.id] ?? 0)
    for (let j = half; j > 0; j--) {
      for (let k = maxTotalScore; k >= score; k--) {
        dp[j]![k] = dp[j]![k] || dp[j - 1]![k - score]!
      }
    }
  }

  const totalScore = members.reduce((acc, m) => acc + Math.round(memberTiers[m.id] ?? 0), 0)

  let team1Score = 0
  let bestDiff = Infinity
  for (let k = 0; k <= maxTotalScore; k++) {
    if (dp[half]![k]) {
      const diff = Math.abs(totalScore - 2 * k)
      if (diff < bestDiff) {
        bestDiff = diff
        team1Score = k
      }
    }
  }

  // 역추적: team1Score를 half명으로 만들 수 있는 멤버 조합 찾기
  const team1: Member[] = []
  const team2: Member[] = []
  let remaining = team1Score
  let membersLeft = half

  for (let i = n - 1; i >= 0 && membersLeft > 0; i--) {
    const score = Math.round(memberTiers[members[i]!.id] ?? 0)
    if (remaining >= score && membersLeft - 1 >= 0 && dp[membersLeft - 1]![remaining - score]) {
      team1.push(members[i]!)
      remaining -= score
      membersLeft--
    }
  }

  // team1에 못 들어간 나머지는 team2
  const team1Ids = new Set(team1.map((m) => m.id))
  for (const m of members) {
    if (!team1Ids.has(m.id)) {
      team2.push(m)
    }
  }

  return [team1, team2]
}

/** 멤버 배열을 무작위로 섞음 */
export const shuffleMembers = <T>(members: T[]): T[] => {
  return [...members].sort(() => Math.random() - 0.5)
}

const membersToString = (members: Member[]): string => {
  return members.map((m) => `<@${m.id}>`).join(', ')
}

/**
 * 랜덤 팀 생성
 */
export const genTeam = (teamCount: number, members: Member[]): string => {
  if (!members.length) {
    return '아직은 멤버가 없어요!'
  }

  let adjustedTeamCount = teamCount
  if (members.length < teamCount) {
    adjustedTeamCount = members.length
  }
  if (adjustedTeamCount < 1) {
    return '팀 수가 1보다 작습니다. :('
  }

  const teamSize = Math.floor(members.length / adjustedTeamCount)
  const shuffled = shuffleMembers(members)

  let remainderIdx = 0
  const teams: Member[][] = Array.from({ length: adjustedTeamCount }, (_, i) => {
    const sliceIdx = i * teamSize
    remainderIdx = sliceIdx + teamSize
    return shuffled.slice(sliceIdx, remainderIdx)
  })

  const remainder = shuffled.slice(remainderIdx)
  const finalTeams = teams.map((team, i) => {
    const extra = remainder[i]
    return extra ? [...team, extra] : team
  })

  return finalTeams.map((team, i) => `**${i + 1}팀:** ${membersToString(team)}`).join('\n')
}

/**
 * 티어 기반 밸런스 팀 생성 (2팀 전용)
 * 점수가 없는 멤버는 랜덤 배치
 */
export const genTeamByTier = (members: Member[]): string => {
  if (!members.length) {
    return '아직은 멤버가 없어요!'
  }

  // 티어가 등록된 멤버와 없는 멤버 분리
  const withTier = members.filter((m) => memberTiers[m.id] !== undefined)
  const withoutTier = members.filter((m) => memberTiers[m.id] === undefined)

  const [team1, team2] = divideTeamByTier(withTier)

  // 티어 없는 멤버는 랜덤 배분
  const shuffledExtra = shuffleMembers(withoutTier)
  shuffledExtra.forEach((m, i) => {
    if (i % 2 === 0) {
      team1.push(m)
    } else {
      team2.push(m)
    }
  })

  const lines = [`**1팀:** ${membersToString(team1)}`, `**2팀:** ${membersToString(team2)}`]

  return lines.join('\n')
}

/** 팀 설정 현황 텍스트 생성 */
export const genMemberSettingContent = (members: Member[], teamCount: number): string => {
  const memberStr = members.length ? membersToString(members) : '**없음**'
  return `팀 수는? **${teamCount}개**\n팀 멤버는? ${memberStr}`
}
