import prisma from '../../config/prisma.js';

export const matchRepository = {
  findMany: (args = {}) => prisma.match.findMany(args),
  findById: (id) => prisma.match.findUnique({
    where: { id },
    include: {
      tournament: true,
      createdBy: true,
      teamA: true,
      teamB: true,
      winnerTeam: true,
      innings: { orderBy: { inningNumber: 'asc' } },
      ballByBall: { orderBy: { createdAt: 'desc' }, take: 20 }
    }
  }),
  create: (data) => prisma.match.create({ data }),
  update: (id, data) => prisma.match.update({ where: { id }, data }),
  delete: (id) => prisma.match.delete({ where: { id } }),
  latestInnings: (matchId) => prisma.innings.findFirst({ where: { matchId }, orderBy: { inningNumber: 'desc' } }),
  createInnings: (data) => prisma.innings.create({ data }),
  updateInnings: (id, data) => prisma.innings.update({ where: { id }, data }),
  createBall: (data) => prisma.ballByBall.create({ data }),
  deleteLastBall: async (inningsId) => {
    const lastBall = await prisma.ballByBall.findFirst({ where: { inningsId }, orderBy: { createdAt: 'desc' } });
    if (!lastBall) return null;
    return prisma.ballByBall.delete({ where: { id: lastBall.id } });
  },
  recentBalls: (inningsId) => prisma.ballByBall.findMany({ where: { inningsId }, orderBy: { createdAt: 'desc' }, take: 12 })
};
