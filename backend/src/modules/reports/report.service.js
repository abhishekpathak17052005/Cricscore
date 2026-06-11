import { exportPlainReportPdf, exportScorecardPdf } from '../../utils/pdfExport.js';
import prisma from '../../config/prisma.js';

export const reportService = {
  scorecard: async (matchId) => {
    const match = await prisma.match.findUnique({ where: { id: matchId }, include: { innings: { orderBy: { inningNumber: 'asc' } }, teamA: true, teamB: true } });
    if (!match) throw new Error('Match not found');
    const innings = match.innings[0] ?? { totalRuns: 0, totalWickets: 0, oversCompleted: '0.0', currentRunRate: 0, target: null };
    const buffer = await exportScorecardPdf({ title: `${match.teamA.name} vs ${match.teamB.name}`, scorecard: { currentScore: `${innings.totalRuns}/${innings.totalWickets}`, overs: innings.oversCompleted, currentRunRate: innings.currentRunRate, target: innings.target, recentBalls: [] } });
    return buffer;
  },
  tournament: async (tournamentId) => {
    const tournament = await prisma.tournament.findUnique({ where: { id: tournamentId } });
    if (!tournament) throw new Error('Tournament not found');
    const matches = await prisma.match.findMany({ where: { tournamentId }, include: { teamA: true, teamB: true } });
    const rows = matches.map((match) => `${match.teamA.name} vs ${match.teamB.name} | ${match.status} | ${match.resultSummary || match.resultText || 'Scheduled'}`);
    return exportPlainReportPdf({ title: `${tournament.name} Tournament Report`, rows });
  },
  points: async (tournamentId) => {
    const tournament = await prisma.tournament.findUnique({ where: { id: tournamentId } });
    if (!tournament) throw new Error('Tournament not found');
    const points = await prisma.pointsTable.findMany({ where: { tournamentId }, include: { team: true }, orderBy: [{ points: 'desc' }, { nrr: 'desc' }] });
    const rows = points.map((row, index) => `${index + 1}. ${row.team.name} | Pts ${row.points} | NRR ${row.nrr}`);
    return exportPlainReportPdf({ title: `${tournament.name} Points Table`, rows });
  },
  statistics: async (tournamentId) => {
    const tournament = await prisma.tournament.findUnique({ where: { id: tournamentId } });
    if (!tournament) throw new Error('Tournament not found');
    const batting = await prisma.battingStats.findMany({ where: { match: { tournamentId } }, include: { player: true }, orderBy: { runs: 'desc' }, take: 10 });
    const rows = batting.map((row) => `${row.player.fullName} | Runs ${row.runs} | Balls ${row.balls} | SR ${row.strikeRate}`);
    return exportPlainReportPdf({ title: `${tournament.name} Player Statistics`, rows });
  }
};
