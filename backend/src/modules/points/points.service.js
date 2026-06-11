import prisma from '../../config/prisma.js';
import { sortPointsTable } from '../../utils/pointsEngine.js';

export const pointsService = {
  list: async (tournamentId) => {
    const rows = await prisma.pointsTable.findMany({ where: { tournamentId }, include: { team: true }, orderBy: [{ points: 'desc' }, { nrr: 'desc' }] });
    return sortPointsTable(rows);
  },
  recalculate: async (tournamentId) => {
    const rows = await prisma.pointsTable.findMany({ where: { tournamentId } });
    const sorted = sortPointsTable(rows).map((row, index) => ({ ...row, position: index + 1 }));
    await Promise.all(sorted.map((row) => prisma.pointsTable.update({ where: { id: row.id }, data: { position: row.position } })));
    return sorted;
  }
};
