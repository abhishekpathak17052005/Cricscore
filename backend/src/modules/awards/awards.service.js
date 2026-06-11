import prisma from '../../config/prisma.js';
import { getTournamentAwards } from '../../utils/awardsEngine.js';

export const awardsService = {
  list: async (tournamentId) => prisma.award.findMany({ where: { tournamentId }, include: { player: true, match: true }, orderBy: [{ awardedAt: 'desc' }, { createdAt: 'desc' }] }),
  compute: async (tournamentId) => {
    const batting = await prisma.battingStats.findMany({ where: { match: { tournamentId } }, include: { player: true } });
    const bowling = await prisma.bowlingStats.findMany({ where: { match: { tournamentId } }, include: { player: true } });
    const fielding = await prisma.fieldingStats.findMany({ where: { match: { tournamentId } }, include: { player: true } });
    const players = new Map();
    const upsert = (player) => {
      if (!players.has(player.id)) players.set(player.id, { id: player.id, fullName: player.fullName, runs: 0, wickets: 0, catches: 0, runOuts: 0 });
      return players.get(player.id);
    };
    batting.forEach((entry) => Object.assign(upsert(entry.player), { runs: (upsert(entry.player).runs ?? 0) + entry.runs }));
    bowling.forEach((entry) => Object.assign(upsert(entry.player), { wickets: (upsert(entry.player).wickets ?? 0) + entry.wickets }));
    fielding.forEach((entry) => Object.assign(upsert(entry.player), { catches: (upsert(entry.player).catches ?? 0) + entry.catches, runOuts: (upsert(entry.player).runOuts ?? 0) + entry.runOuts }));

    const awards = getTournamentAwards({ players: [...players.values()] });
    return awards;
  }
};
