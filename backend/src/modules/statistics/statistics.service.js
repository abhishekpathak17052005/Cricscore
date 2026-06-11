import prisma from '../../config/prisma.js';
import { buildLeaderboard } from '../../utils/statisticsEngine.js';

export const statisticsService = {
  summary: async (tournamentId) => {
    const batting = await prisma.battingStats.findMany({ where: { match: { tournamentId } }, include: { player: true } });
    const bowling = await prisma.bowlingStats.findMany({ where: { match: { tournamentId } }, include: { player: true } });
    const fielding = await prisma.fieldingStats.findMany({ where: { match: { tournamentId } }, include: { player: true } });

    const players = new Map();
    const ensure = (player) => {
      if (!players.has(player.id)) {
        players.set(player.id, { id: player.id, name: player.fullName, runs: 0, balls: 0, fours: 0, sixes: 0, wickets: 0, overs: 0, economy: 0, catches: 0, runOuts: 0, stumpings: 0, strikeRate: 0 });
      }
      return players.get(player.id);
    };

    batting.forEach((row) => Object.assign(ensure(row.player), row));
    bowling.forEach((row) => Object.assign(ensure(row.player), row));
    fielding.forEach((row) => Object.assign(ensure(row.player), row));

    return buildLeaderboard([...players.values()]);
  }
};
