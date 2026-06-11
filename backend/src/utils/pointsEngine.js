export const sortPointsTable = (rows) => [...rows].sort((left, right) => {
  if (right.points !== left.points) return right.points - left.points;
  return right.nrr - left.nrr;
});

export const updatePointsOnResult = (table, winnerTeamId, teamAId, teamBId, isTied = false, isNoResult = false) => {
  const entries = table.map((entry) => ({ ...entry }));
  const teamA = entries.find((entry) => entry.teamId === teamAId);
  const teamB = entries.find((entry) => entry.teamId === teamBId);
  if (!teamA || !teamB) return entries;

  teamA.played += 1;
  teamB.played += 1;

  if (isNoResult) {
    teamA.noResult += 1;
    teamB.noResult += 1;
    teamA.points += 1;
    teamB.points += 1;
  } else if (isTied) {
    teamA.tied += 1;
    teamB.tied += 1;
    teamA.points += 1;
    teamB.points += 1;
  } else if (winnerTeamId === teamAId) {
    teamA.won += 1;
    teamB.lost += 1;
    teamA.points += 2;
  } else if (winnerTeamId === teamBId) {
    teamB.won += 1;
    teamA.lost += 1;
    teamB.points += 2;
  }

  return entries;
};
