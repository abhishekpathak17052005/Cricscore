import prisma from '../../config/prisma.js';

export const searchService = {
  search: async (query, tournamentId) => {
    const [players, teams, matches] = await Promise.all([
      prisma.player.findMany({ where: { fullName: { contains: query, mode: 'insensitive' }, ...(tournamentId ? { team: { tournamentId } } : {}) }, include: { team: true }, take: 20 }),
      prisma.team.findMany({ where: { name: { contains: query, mode: 'insensitive' }, ...(tournamentId ? { tournamentId } : {}) }, take: 20 }),
      prisma.match.findMany({ where: { OR: [{ venue: { contains: query, mode: 'insensitive' } }, { resultSummary: { contains: query, mode: 'insensitive' } }], ...(tournamentId ? { tournamentId } : {}) }, include: { teamA: true, teamB: true }, take: 20 })
    ]);

    return { players, teams, matches };
  }
};
