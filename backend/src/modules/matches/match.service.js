import { ApiError } from '../../utils/apiError.js';
import prisma from '../../config/prisma.js';
import { matchRepository } from './match.repository.js';
import { computeScoreboard } from '../../utils/scoringEngine.js';
import { sortPointsTable, updatePointsOnResult } from '../../utils/pointsEngine.js';

const toSummary = async (matchId) => {
  const match = await matchRepository.findById(matchId);
  if (!match) throw new ApiError(404, 'Match not found');
  const innings = match.innings[0] || null;
  return {
    match,
    innings,
    scoreboard: innings
      ? computeScoreboard({
          innings,
          match,
          battingStriker: null,
          nonStriker: null,
          bowler: null,
          recentBalls: match.ballByBall.map((ball) => ball.description || `${ball.runs}`)
        })
      : null
  };
};

export const matchService = {
  list: (query) => matchRepository.findMany({
    orderBy: { scheduledAt: 'asc' },
    include: { tournament: true, teamA: true, teamB: true },
    ...query
  }),
  getById: (id) => matchRepository.findById(id),
  create: (payload) => matchRepository.create(payload),
  update: (id, payload) => matchRepository.update(id, payload),
  remove: (id) => matchRepository.delete(id),
  schedule: async (payload) => matchRepository.create(payload),
  startLive: async (matchId) => {
    const match = await matchRepository.findById(matchId);
    if (!match) throw new ApiError(404, 'Match not found');
    if (match.status === 'COMPLETED') throw new ApiError(400, 'Match already completed');
    await prisma.match.update({ where: { id: matchId }, data: { status: 'LIVE' } });
    const firstInnings = await prisma.innings.findFirst({ where: { matchId, inningNumber: 1 } });
    if (!firstInnings) {
      await matchRepository.createInnings({
        matchId,
        battingTeamId: match.teamAId,
        bowlingTeamId: match.teamBId,
        inningNumber: 1,
        target: null
      });
    }
    const summary = await toSummary(matchId);
    return summary;
  },
  completeMatch: async (matchId, payload = {}) => {
    const match = await matchRepository.findById(matchId);
    if (!match) throw new ApiError(404, 'Match not found');
    await prisma.match.update({
      where: { id: matchId },
      data: {
        status: 'COMPLETED',
        winnerTeamId: payload.winnerTeamId ?? null,
        winningTeamId: payload.winnerTeamId ?? null,
        resultSummary: payload.resultSummary ?? 'Match completed',
        resultText: payload.resultSummary ?? 'Match completed'
      }
    });
    const points = await prisma.pointsTable.findMany({ where: { tournamentId: match.tournamentId } });
    const table = updatePointsOnResult(points, payload.winnerTeamId, match.teamAId, match.teamBId, payload.isTied, payload.isNoResult).map((row) => ({
      id: row.id,
      played: row.played,
      won: row.won,
      lost: row.lost,
      tied: row.tied,
      noResult: row.noResult,
      points: row.points,
      nrr: row.nrr ?? 0
    }));
    await Promise.all(table.map((entry) => prisma.pointsTable.update({ where: { id: entry.id }, data: { played: entry.played, won: entry.won, lost: entry.lost, tied: entry.tied, noResult: entry.noResult, points: entry.points, nrr: entry.nrr } })));
    const sorted = sortPointsTable(table);
    await Promise.all(sorted.map((entry, index) => prisma.pointsTable.update({ where: { id: entry.id }, data: { position: index + 1 } })));
    const summary = await toSummary(matchId);
    return summary;
  },
  summary: toSummary
};
