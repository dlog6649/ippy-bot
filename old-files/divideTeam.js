import { maxScore, memberTiers } from "./app.js"

/**
 * examples
 * [1,70,70,80,90] => [151, 160]
 * [1,5,10,10,90] => [25, 91]
 */
const divideTeam = (scores) => {
  const MAX_SCORE = 5
  const scoresCount = scores.length
  const halfScoresCount = Math.floor(scoresCount / 2)
  // n/2에서 가능한 최대 무게
  const MAX_TOTAL_SCORE = halfScoresCount * MAX_SCORE

  const totalScore = scores.reduce((sum, weight) => sum + weight, 0)

  const dp = Array(scoresCount + 1)
    .fill(0)
    .map(() => Array(MAX_TOTAL_SCORE + 1).fill(false))
  dp[0][0] = true

  // console.log("dp: ", dp);

  for (let i = 0; i < scoresCount; i++) {
    for (let j = halfScoresCount; j > 0; j--) {
      for (let k = MAX_TOTAL_SCORE; k >= scores[i]; k--) {
        // 1번째
        // dp[1][5] = dp[1][5] || dp[0][4]
        // dp[1][4] = dp[1][4] || dp[0][3]
        // dp[1][3] = dp[1][3] || dp[0][2]
        // dp[1][2] = dp[1][2] || dp[0][1]
        // dp[1][1] = dp[1][1] || dp[0][0]

        // 2번째
        // dp[1][5] = dp[1][5] || dp[0][3]
        // dp[1][4] = dp[1][4] || dp[0][2]
        // dp[1][3] = dp[1][3] || dp[0][1]
        // dp[1][2] = dp[1][2] || dp[0][0]

        dp[j][k] = dp[j][k] || dp[j - 1][k - scores[i]]
      }
    }
  }

  let team1Score = 0,
    team2Score = 0,
    scoreDiff = Infinity

  for (let k = 0; k <= MAX_TOTAL_SCORE; k++) {
    if (dp[halfScoresCount][k]) {
      if (scoreDiff > Math.abs(totalScore - 2 * k)) {
        scoreDiff = Math.abs(totalScore - 2 * k)
        team1Score = k
      }
    }
  }

  team2Score = totalScore - team1Score

  if (team1Score > team2Score) {
    const temp = team1Score
    team1Score = team2Score
    team2Score = temp
  }

  return [team1Score, team2Score]
}

export default divideTeam

const divideTeam2 = (members) => {
  const membersCount = members.length
  const halfScoresCount = Math.floor(membersCount / 2)
  // n/2에서 가능한 최대 무게
  const MAX_TOTAL_SCORE = halfScoresCount * maxScore

  const totalScore = members.reduce((acc, cur) => acc + memberTiers[cur.id], 0)

  const dp = Array(membersCount + 1)
    .fill(0)
    .map(() => Array(MAX_TOTAL_SCORE + 1).fill(false))
  dp[0][0] = true

  // console.log("dp: ", dp);

  for (let i = 0; i < membersCount; i++) {
    for (let j = halfScoresCount; j > 0; j--) {
      const memberScore = memberTiers[members[i].id]
      for (let k = MAX_TOTAL_SCORE; k >= memberScore; k--) {
        // 1번째
        // dp[1][5] = dp[1][5] || dp[0][4]
        // dp[1][4] = dp[1][4] || dp[0][3]
        // dp[1][3] = dp[1][3] || dp[0][2]
        // dp[1][2] = dp[1][2] || dp[0][1]
        // dp[1][1] = dp[1][1] || dp[0][0]

        // 2번째
        // dp[1][5] = dp[1][5] || dp[0][3]
        // dp[1][4] = dp[1][4] || dp[0][2]
        // dp[1][3] = dp[1][3] || dp[0][1]
        // dp[1][2] = dp[1][2] || dp[0][0]

        dp[j][k] = dp[j][k] || dp[j - 1][k - memberScore]
      }
    }
  }

  let team1Score = 0,
    team2Score = 0,
    scoreDiff = Infinity

  for (let k = 0; k <= MAX_TOTAL_SCORE; k++) {
    if (dp[halfScoresCount][k]) {
      if (scoreDiff > Math.abs(totalScore - 2 * k)) {
        scoreDiff = Math.abs(totalScore - 2 * k)
        team1Score = k
      }
    }
  }

  team2Score = totalScore - team1Score

  if (team1Score > team2Score) {
    const temp = team1Score
    team1Score = team2Score
    team2Score = temp
  }

  return [team1Score, team2Score]
}
