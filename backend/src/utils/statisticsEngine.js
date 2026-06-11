export const buildLeaderboard = (players) => ({
  mostRuns: [...players].sort((a, b) => b.runs - a.runs),
  mostWickets: [...players].sort((a, b) => b.wickets - a.wickets),
  mostSixes: [...players].sort((a, b) => b.sixes - a.sixes),
  mostFours: [...players].sort((a, b) => b.fours - a.fours),
  bestStrikeRate: [...players].filter((player) => player.balls >= 10).sort((a, b) => b.strikeRate - a.strikeRate),
  bestEconomy: [...players].filter((player) => player.overs >= 2).sort((a, b) => a.economy - b.economy),
  mostCatches: [...players].sort((a, b) => b.catches - a.catches)
});

export const buildAwards = (players) => {
  const score = (player) => (player.runs ?? 0) + (player.wickets ?? 0) * 20 + (player.catches ?? 0) * 10 + (player.runOuts ?? 0) * 15;
  return [...players]
    .map((player) => ({ ...player, tournamentPoints: score(player) }))
    .sort((a, b) => b.tournamentPoints - a.tournamentPoints);
};
