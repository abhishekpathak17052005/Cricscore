export const getTournamentAwards = ({ players }) => {
  const scored = players.map((player) => ({
    ...player,
    tournamentPoints: (player.runs ?? 0) + (player.wickets ?? 0) * 20 + (player.catches ?? 0) * 10 + (player.runOuts ?? 0) * 15
  }));

  const sortedByRuns = [...scored].sort((a, b) => b.runs - a.runs);
  const sortedByWickets = [...scored].sort((a, b) => b.wickets - a.wickets);
  const sortedByCatches = [...scored].sort((a, b) => b.catches - a.catches);
  const sortedByScore = [...scored].sort((a, b) => b.tournamentPoints - a.tournamentPoints);

  return {
    bestBatsman: sortedByRuns[0] ?? null,
    bestBowler: sortedByWickets[0] ?? null,
    bestAllRounder: sortedByScore[0] ?? null,
    bestFielder: sortedByCatches[0] ?? null,
    emergingPlayer: sortedByRuns.find((player) => player.runs > 100) ?? sortedByRuns[0] ?? null,
    playerOfTheMatch: sortedByScore[0] ?? null,
    manOfTheTournament: sortedByScore[0] ?? null
  };
};
