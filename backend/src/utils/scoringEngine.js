const ballsToOvers = (balls) => `${Math.floor(balls / 6)}.${balls % 6}`;

const oversToBalls = (overs) => {
  if (typeof overs === 'number') return Math.round(overs * 6);
  const [whole, fraction = '0'] = String(overs ?? '0.0').split('.');
  return Number(whole) * 6 + Number(fraction);
};

export const computeScoreboard = ({ innings, match, battingStriker, nonStriker, bowler, recentBalls }) => ({
  currentScore: `${innings.totalRuns}/${innings.totalWickets ?? innings.wickets ?? 0}`,
  overs: innings.oversCompleted ?? ballsToOvers(innings.balls ?? 0),
  currentRunRate: Number(innings.currentRunRate ?? 0).toFixed(2),
  requiredRunRate: (() => {
    if (innings.requiredRunRate != null) {
      return Number(innings.requiredRunRate).toFixed(2);
    }

    if (!match?.target) {
      return null;
    }

    const ballsBowled = innings.balls ?? oversToBalls(innings.oversCompleted ?? '0.0');
    const ballsRemaining = Math.max(1, (match.overs * 6) - ballsBowled);
    return Number(((match.target - innings.totalRuns) / ballsRemaining) * 6).toFixed(2);
  })(),
  target: innings.target ?? match.target ?? null,
  currentBatsmen: [battingStriker, nonStriker].filter(Boolean),
  currentBowler: bowler ?? null,
  partnership: {
    runs: innings.totalRuns % 100,
    balls: innings.balls ?? oversToBalls(innings.oversCompleted ?? '0.0')
  },
  recentBalls
});

export const applyBallEvent = ({ innings, eventType, runs = 0, extraRuns = 0, wicket = false }) => {
  const legal = eventType !== 'WIDE' && eventType !== 'NO_BALL';
  const totalRuns = innings.totalRuns + runs + extraRuns;
  const totalWickets = (innings.totalWickets ?? innings.wickets ?? 0) + (wicket ? 1 : 0);
  const balls = (innings.balls ?? oversToBalls(innings.oversCompleted ?? '0.0')) + (legal ? 1 : 0);
  const oversCompleted = ballsToOvers(balls);
  const currentRunRate = balls > 0 ? (totalRuns / (balls / 6)) : 0;
  return {
    totalRuns,
    totalWickets,
    balls,
    oversCompleted,
    currentRunRate,
    extras: (innings.extras ?? 0) + extraRuns,
    wides: (innings.wides ?? 0) + (eventType === 'WIDE' ? 1 : 0),
    noBalls: (innings.noBalls ?? 0) + (eventType === 'NO_BALL' ? 1 : 0),
    byes: innings.byes ?? 0,
    legByes: innings.legByes ?? 0
  };
};
