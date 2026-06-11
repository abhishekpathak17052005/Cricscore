export const ballsToOvers = (balls) => `${Math.floor(balls / 6)}.${balls % 6}`;

export const calculateStrikeRate = (runs, balls) => (balls > 0 ? Number(((runs / balls) * 100).toFixed(2)) : 0);
export const calculateEconomy = (runs, balls) => (balls > 0 ? Number(((runs * 6) / balls).toFixed(2)) : 0);
export const calculateRunRate = (runs, balls) => (balls > 0 ? Number(((runs * 6) / balls).toFixed(2)) : 0);
export const calculateRequiredRunRate = (target, runs, balls, totalBalls) => {
  const ballsRemaining = Math.max(totalBalls - balls, 0);
  if (ballsRemaining === 0) return 0;
  return Number((((target - runs) * 6) / ballsRemaining).toFixed(2));
};

export const pointsFromResult = (match) => {
  if (match.winningTeamId) return 2;
  if (match.status === 'COMPLETED' && !match.winningTeamId) return 1;
  return 0;
};

export const computeNRR = (runsFor, oversFaced, runsAgainst, oversBowled) => {
  const scored = oversFaced > 0 ? runsFor / oversFaced : 0;
  const conceded = oversBowled > 0 ? runsAgainst / oversBowled : 0;
  return Number((scored - conceded).toFixed(3));
};
