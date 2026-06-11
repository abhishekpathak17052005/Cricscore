import prisma from '../../config/prisma.js';
import { ApiError } from '../../utils/apiError.js';
import { applyBallEvent, computeScoreboard } from '../../utils/scoringEngine.js';

const ensureLiveMatch = async (matchId) => {
  const match = await prisma.match.findUnique({ where: { id: matchId }, include: { innings: { orderBy: { inningNumber: 'asc' } } } });
  if (!match) throw new ApiError(404, 'Match not found');
  if (match.status !== 'LIVE') throw new ApiError(400, 'Match is not live');
  const innings = match.innings[match.innings.length - 1];
  if (!innings) throw new ApiError(400, 'No innings found for this match');
  return { match, innings };
};

const nextBallNumbers = async (inningsId) => {
  const lastBall = await prisma.ballByBall.findFirst({ where: { inningsId }, orderBy: { createdAt: 'desc' } });
  if (!lastBall) return { overNumber: 0, ballNumber: 1 };
  if (lastBall.ballNumber >= 6) return { overNumber: lastBall.overNumber + 1, ballNumber: 1 };
  return { overNumber: lastBall.overNumber, ballNumber: lastBall.ballNumber + 1 };
};

export const scoringService = {
  scoreBall: async ({ matchId, payload, userId }) => {
    const { match, innings } = await ensureLiveMatch(matchId);
    const { overNumber, ballNumber } = await nextBallNumbers(innings.id);
    const updated = applyBallEvent({ innings, ...payload });

    const ball = await prisma.ballByBall.create({
      data: {
        inningsId: innings.id,
        overNumber,
        ballNumber,
        batsmanId: payload.batsmanId ?? null,
        nonStrikerId: payload.nonStrikerId ?? null,
        bowlerId: payload.bowlerId ?? null,
        runs: payload.runs ?? 0,
        eventType: payload.eventType ?? 'RUN',
        wicketType: payload.wicketType ?? null,
        extraRuns: payload.extraRuns ?? 0,
        description: payload.description ?? null,
        createdById: userId ?? null,
        isLegalBall: payload.eventType !== 'WIDE' && payload.eventType !== 'NO_BALL'
      }
    });

    const inning = await prisma.innings.update({ where: { id: innings.id }, data: updated });
    const recentBalls = await prisma.ballByBall.findMany({ where: { inningsId: innings.id }, orderBy: { createdAt: 'desc' }, take: 6 });
    const summary = computeScoreboard({ innings: inning, match, battingStriker: null, nonStriker: null, bowler: null, recentBalls });
    return { ball, inning, summary };
  },
  undoLastBall: async (matchId) => {
    const { innings } = await ensureLiveMatch(matchId);
    const lastBall = await prisma.ballByBall.findFirst({ where: { inningsId: innings.id }, orderBy: { createdAt: 'desc' } });
    if (!lastBall) throw new ApiError(400, 'No balls to undo');
    await prisma.ballByBall.delete({ where: { id: lastBall.id } });
    const updatedInnings = await prisma.innings.findUnique({ where: { id: innings.id } });
    return updatedInnings;
  },
  summary: async (matchId) => {
    const { match, innings } = await ensureLiveMatch(matchId);
    return computeScoreboard({ innings, match, battingStriker: null, nonStriker: null, bowler: null, recentBalls: await prisma.ballByBall.findMany({ where: { inningsId: innings.id }, orderBy: { createdAt: 'desc' }, take: 6 }) });
  }
};
