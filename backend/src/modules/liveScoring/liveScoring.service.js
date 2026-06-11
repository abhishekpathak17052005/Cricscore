import prisma from '../../config/prisma.js';
import { ApiError } from '../../utils/apiError.js';

const oversFromBalls = (balls) => `${Math.floor(balls / 6)}.${balls % 6}`;

const runRate = (score, legalBalls) => {
  if (!legalBalls) return '0.00';
  return Number(score / (legalBalls / 6)).toFixed(2);
};

const requiredRunRate = (target, score, legalBalls, maxOvers = 20) => {
  if (!target) return null;
  const remainingRuns = Math.max(0, target - score);
  const remainingBalls = Math.max(1, (maxOvers * 6) - legalBalls);
  return Number((remainingRuns / remainingBalls) * 6).toFixed(2);
};

const ensureMatch = async (matchId) => {
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: {
      teamA: true,
      teamB: true,
      tournament: true
    }
  });

  if (!match) {
    throw new ApiError(404, 'Match not found');
  }

  return match;
};

const ensureState = async (matchId) => {
  const state = await prisma.matchState.findUnique({
    where: { matchId },
    include: {
      striker: true,
      nonStriker: true,
      bowler: true,
      battingTeam: true,
      bowlingTeam: true,
      match: {
        include: {
          teamA: true,
          teamB: true
        }
      }
    }
  });

  if (!state) {
    throw new ApiError(400, 'Match is not initialized for live scoring');
  }

  return state;
};

const ensurePlayersBelongToTeam = async (teamId, playerIds) => {
  const players = await prisma.player.findMany({
    where: { id: { in: playerIds }, teamId },
    select: { id: true }
  });

  if (players.length !== playerIds.length) {
    throw new ApiError(400, 'One or more selected players do not belong to the selected team');
  }
};

const upsertBatting = (matchId, playerId, data) => prisma.battingStats.upsert({
  where: { matchId_playerId: { matchId, playerId } },
  update: data,
  create: {
    matchId,
    playerId,
    runs: data.runs?.increment ?? 0,
    balls: data.balls?.increment ?? 0,
    fours: data.fours?.increment ?? 0,
    sixes: data.sixes?.increment ?? 0,
    strikeRate: 0
  }
});

const upsertBowling = (matchId, playerId, data) => prisma.bowlingStats.upsert({
  where: { matchId_playerId: { matchId, playerId } },
  update: data,
  create: {
    matchId,
    playerId,
    overs: data.overs ?? 0,
    runs: data.runs?.increment ?? 0,
    wickets: data.wickets?.increment ?? 0,
    wides: data.wides?.increment ?? 0,
    noBalls: data.noBalls?.increment ?? 0,
    economy: 0
  }
});

const upsertFielding = (matchId, playerId, data) => prisma.fieldingStats.upsert({
  where: { matchId_playerId: { matchId, playerId } },
  update: data,
  create: {
    matchId,
    playerId,
    catches: data.catches?.increment ?? 0,
    runOuts: data.runOuts?.increment ?? 0,
    stumpings: data.stumpings?.increment ?? 0
  }
});

const updateRates = async (matchId, strikerId, bowlerId, legalBallsForBowler) => {
  const [batting, bowling] = await Promise.all([
    prisma.battingStats.findUnique({ where: { matchId_playerId: { matchId, playerId: strikerId } } }),
    prisma.bowlingStats.findUnique({ where: { matchId_playerId: { matchId, playerId: bowlerId } } })
  ]);

  const tasks = [];

  if (batting) {
    const sr = batting.balls > 0 ? Number(((batting.runs / batting.balls) * 100).toFixed(2)) : 0;
    tasks.push(prisma.battingStats.update({ where: { id: batting.id }, data: { strikeRate: sr } }));
  }

  if (bowling) {
    const economy = legalBallsForBowler > 0 ? Number(((bowling.runs / legalBallsForBowler) * 6).toFixed(2)) : 0;
    tasks.push(prisma.bowlingStats.update({ where: { id: bowling.id }, data: { economy } }));
  }

  if (tasks.length) {
    await Promise.all(tasks);
  }
};

const buildLivePayload = async (matchId) => {
  const [state, recentBallEvents, strikerStats, nonStrikerStats, bowlerStats] = await Promise.all([
    ensureState(matchId),
    prisma.ballEvent.findMany({
      where: { matchId },
      orderBy: { createdAt: 'desc' },
      take: 6
    }),
    prisma.battingStats.findFirst({ where: { matchId, playerId: (await ensureState(matchId)).strikerId } }),
    prisma.battingStats.findFirst({ where: { matchId, playerId: (await ensureState(matchId)).nonStrikerId } }),
    prisma.bowlingStats.findFirst({ where: { matchId, playerId: (await ensureState(matchId)).bowlerId } })
  ]);

  return {
    matchId,
    matchName: `${state.match.teamA.name} vs ${state.match.teamB.name}`,
    innings: state.innings,
    score: `${state.score}/${state.wickets}`,
    overs: state.overs,
    crr: runRate(state.score, state.legalBalls),
    target: state.target,
    rrr: requiredRunRate(state.target, state.score, state.legalBalls, state.match.overs),
    striker: {
      ...state.striker,
      runs: strikerStats?.runs ?? 0,
      balls: strikerStats?.balls ?? 0,
      fours: strikerStats?.fours ?? 0,
      sixes: strikerStats?.sixes ?? 0,
      strikeRate: strikerStats?.strikeRate ?? 0
    },
    nonStriker: {
      ...state.nonStriker,
      runs: nonStrikerStats?.runs ?? 0,
      balls: nonStrikerStats?.balls ?? 0,
      fours: nonStrikerStats?.fours ?? 0,
      sixes: nonStrikerStats?.sixes ?? 0,
      strikeRate: nonStrikerStats?.strikeRate ?? 0
    },
    bowler: {
      ...state.bowler,
      overs: oversFromBalls(Math.round((bowlerStats?.overs ?? 0) * 6)),
      runs: bowlerStats?.runs ?? 0,
      wickets: bowlerStats?.wickets ?? 0,
      economy: bowlerStats?.economy ?? 0
    },
    recentBalls: recentBallEvents.map((event) => event.display || String(event.runs)).reverse()
  };
};

const getBowlerBalls = async (matchId, bowlerId) => {
  const legalDeliveries = await prisma.ballEvent.count({
    where: {
      matchId,
      bowlerId,
      isLegalBall: true
    }
  });
  return legalDeliveries;
};

const applyInverseForUndo = async (event) => {
  const batsmanRuns = event.extraType ? 0 : event.runs;
  const bowlerRuns = event.extraType === 'BYE' || event.extraType === 'LEG_BYE' ? 0 : event.runs;

  await Promise.all([
    prisma.battingStats.updateMany({
      where: { matchId: event.matchId, playerId: event.batsmanId },
      data: {
        runs: { decrement: batsmanRuns },
        balls: { decrement: event.isLegalBall ? 1 : 0 },
        fours: { decrement: !event.extraType && event.runs === 4 ? 1 : 0 },
        sixes: { decrement: !event.extraType && event.runs === 6 ? 1 : 0 }
      }
    }),
    prisma.bowlingStats.updateMany({
      where: { matchId: event.matchId, playerId: event.bowlerId },
      data: {
        runs: { decrement: bowlerRuns },
        overs: { decrement: event.isLegalBall ? (1 / 6) : 0 },
        wides: { decrement: event.extraType === 'WIDE' ? 1 : 0 },
        noBalls: { decrement: event.extraType === 'NO_BALL' ? 1 : 0 },
        wickets: { decrement: event.wicket && event.dismissalType && !['RUN_OUT', 'RETIRED_HURT'].includes(event.dismissalType) ? 1 : 0 }
      }
    })
  ]);

  if (event.fielderId && event.wicket && event.dismissalType) {
    await prisma.fieldingStats.updateMany({
      where: { matchId: event.matchId, playerId: event.fielderId },
      data: {
        catches: { decrement: event.dismissalType === 'CAUGHT' ? 1 : 0 },
        stumpings: { decrement: event.dismissalType === 'STUMPED' ? 1 : 0 },
        runOuts: { decrement: event.dismissalType === 'RUN_OUT' ? 1 : 0 }
      }
    });
  }
};

export const liveScoringService = {
  initialize: async (matchId, payload) => {
    const match = await ensureMatch(matchId);

    const required = [payload.battingTeamId, payload.bowlingTeamId, payload.strikerId, payload.nonStrikerId, payload.bowlerId].every(Boolean);
    if (!required) {
      throw new ApiError(400, 'battingTeamId, bowlingTeamId, strikerId, nonStrikerId and bowlerId are required');
    }

    if (payload.battingTeamId === payload.bowlingTeamId) {
      throw new ApiError(400, 'Batting and bowling teams must be different');
    }

    await ensurePlayersBelongToTeam(payload.battingTeamId, [payload.strikerId, payload.nonStrikerId]);
    await ensurePlayersBelongToTeam(payload.bowlingTeamId, [payload.bowlerId]);

    await prisma.match.update({
      where: { id: matchId },
      data: {
        status: 'LIVE',
        currentInnings: 1
      }
    });

    await prisma.matchState.upsert({
      where: { matchId },
      update: {
        innings: 1,
        battingTeamId: payload.battingTeamId,
        bowlingTeamId: payload.bowlingTeamId,
        strikerId: payload.strikerId,
        nonStrikerId: payload.nonStrikerId,
        bowlerId: payload.bowlerId,
        score: 0,
        wickets: 0,
        legalBalls: 0,
        overs: '0.0',
        target: null,
        completed: false
      },
      create: {
        matchId,
        innings: 1,
        battingTeamId: payload.battingTeamId,
        bowlingTeamId: payload.bowlingTeamId,
        strikerId: payload.strikerId,
        nonStrikerId: payload.nonStrikerId,
        bowlerId: payload.bowlerId,
        score: 0,
        wickets: 0,
        legalBalls: 0,
        overs: '0.0',
        target: null,
        completed: false
      }
    });

    await prisma.ballEvent.deleteMany({ where: { matchId } });

    return buildLivePayload(match.id);
  },

  getState: async (matchId) => buildLivePayload(matchId),

  recordBall: async (matchId, payload) => {
    const state = await ensureState(matchId);

    if (state.completed) {
      throw new ApiError(400, 'Innings already completed');
    }

    const runs = Number(payload.runs ?? 0);
    const extraType = payload.extraType ?? null;
    const isLegalBall = !['WIDE', 'NO_BALL'].includes(extraType);
    const teamRuns = runs;
    const batsmanRuns = extraType ? 0 : runs;
    const bowlerRuns = ['BYE', 'LEG_BYE'].includes(extraType) ? 0 : runs;
    const wicket = Boolean(payload.wicket);
    const dismissalType = payload.dismissalType ?? null;

    const before = {
      score: state.score,
      wickets: state.wickets,
      legalBalls: state.legalBalls,
      overs: state.overs,
      strikerId: state.strikerId,
      nonStrikerId: state.nonStrikerId,
      bowlerId: state.bowlerId,
      completed: state.completed
    };

    const next = {
      score: state.score + teamRuns,
      wickets: state.wickets,
      legalBalls: state.legalBalls + (isLegalBall ? 1 : 0),
      strikerId: state.strikerId,
      nonStrikerId: state.nonStrikerId,
      bowlerId: state.bowlerId,
      completed: false
    };

    if (wicket) {
      next.wickets += 1;
      if (payload.newBatsmanId) {
        await ensurePlayersBelongToTeam(state.battingTeamId, [payload.newBatsmanId]);
        next.strikerId = payload.newBatsmanId;
      }
    }

    if (teamRuns % 2 === 1 && !wicket) {
      const oldStriker = next.strikerId;
      next.strikerId = next.nonStrikerId;
      next.nonStrikerId = oldStriker;
    }

    const overCompleted = isLegalBall && next.legalBalls % 6 === 0;
    if (overCompleted) {
      const oldStriker = next.strikerId;
      next.strikerId = next.nonStrikerId;
      next.nonStrikerId = oldStriker;
    }

    next.overs = oversFromBalls(next.legalBalls);

    if (next.wickets >= 10) {
      next.completed = true;
    }

    const over = Math.floor(state.legalBalls / 6);
    const ball = (state.legalBalls % 6) + 1;

    const display = wicket ? 'W' : (extraType ? `${extraType[0]}${runs}` : String(runs));

    const ballEvent = await prisma.ballEvent.create({
      data: {
        matchId,
        innings: state.innings,
        over,
        ball,
        batsmanId: before.strikerId,
        bowlerId: before.bowlerId,
        fielderId: payload.fielderId ?? null,
        runs,
        extraType,
        wicket,
        dismissalType,
        isLegalBall,
        previousState: JSON.stringify(before),
        display
      }
    });

    await Promise.all([
      upsertBatting(matchId, before.strikerId, {
        runs: { increment: batsmanRuns },
        balls: { increment: isLegalBall ? 1 : 0 },
        fours: { increment: !extraType && runs === 4 ? 1 : 0 },
        sixes: { increment: !extraType && runs === 6 ? 1 : 0 }
      }),
      upsertBowling(matchId, before.bowlerId, {
        overs: isLegalBall ? (1 / 6) : 0,
        runs: { increment: bowlerRuns },
        wickets: { increment: wicket && dismissalType && !['RUN_OUT', 'RETIRED_HURT'].includes(dismissalType) ? 1 : 0 },
        wides: { increment: extraType === 'WIDE' ? 1 : 0 },
        noBalls: { increment: extraType === 'NO_BALL' ? 1 : 0 }
      })
    ]);

    if (wicket && payload.fielderId && dismissalType) {
      await upsertFielding(matchId, payload.fielderId, {
        catches: { increment: dismissalType === 'CAUGHT' ? 1 : 0 },
        runOuts: { increment: dismissalType === 'RUN_OUT' ? 1 : 0 },
        stumpings: { increment: dismissalType === 'STUMPED' ? 1 : 0 }
      });
    }

    await prisma.matchState.update({
      where: { matchId },
      data: {
        score: next.score,
        wickets: next.wickets,
        legalBalls: next.legalBalls,
        overs: next.overs,
        strikerId: next.strikerId,
        nonStrikerId: next.nonStrikerId,
        bowlerId: next.bowlerId,
        completed: next.completed
      }
    });

    const bowlerBalls = await getBowlerBalls(matchId, before.bowlerId);
    await updateRates(matchId, before.strikerId, before.bowlerId, bowlerBalls);

    return {
      state: await buildLivePayload(matchId),
      ballEvent,
      needNextBowler: overCompleted
    };
  },

  selectNextBowler: async (matchId, payload) => {
    const state = await ensureState(matchId);

    if (!payload.bowlerId) {
      throw new ApiError(400, 'bowlerId is required');
    }

    await ensurePlayersBelongToTeam(state.bowlingTeamId, [payload.bowlerId]);

    await prisma.matchState.update({
      where: { matchId },
      data: { bowlerId: payload.bowlerId }
    });

    return buildLivePayload(matchId);
  },

  undoLastBall: async (matchId) => {
    const state = await ensureState(matchId);

    const last = await prisma.ballEvent.findFirst({
      where: { matchId, innings: state.innings },
      orderBy: { createdAt: 'desc' }
    });

    if (!last) {
      throw new ApiError(400, 'No ball to undo');
    }

    if (!last.previousState) {
      throw new ApiError(500, 'Cannot undo this event');
    }

    await applyInverseForUndo(last);

    const previous = JSON.parse(last.previousState);

    await prisma.matchState.update({
      where: { matchId },
      data: {
        score: previous.score,
        wickets: previous.wickets,
        legalBalls: previous.legalBalls,
        overs: previous.overs,
        strikerId: previous.strikerId,
        nonStrikerId: previous.nonStrikerId,
        bowlerId: previous.bowlerId,
        completed: previous.completed
      }
    });

    await prisma.ballEvent.delete({ where: { id: last.id } });

    const bowlerBalls = await getBowlerBalls(matchId, previous.bowlerId);
    await updateRates(matchId, previous.strikerId, previous.bowlerId, bowlerBalls);

    return buildLivePayload(matchId);
  },

  scorecard: async (matchId) => {
    const [state, batting, bowling, fielding, extras, balls] = await Promise.all([
      ensureState(matchId),
      prisma.battingStats.findMany({ where: { matchId }, include: { player: true }, orderBy: [{ runs: 'desc' }, { balls: 'asc' }] }),
      prisma.bowlingStats.findMany({ where: { matchId }, include: { player: true }, orderBy: [{ wickets: 'desc' }, { economy: 'asc' }] }),
      prisma.fieldingStats.findMany({ where: { matchId }, include: { player: true } }),
      prisma.ballEvent.groupBy({ by: ['extraType'], where: { matchId, extraType: { not: null } }, _sum: { runs: true } }),
      prisma.ballEvent.findMany({ where: { matchId }, orderBy: { createdAt: 'asc' } })
    ]);

    const extrasRow = {
      wide: extras.find((row) => row.extraType === 'WIDE')?._sum.runs ?? 0,
      noBall: extras.find((row) => row.extraType === 'NO_BALL')?._sum.runs ?? 0,
      bye: extras.find((row) => row.extraType === 'BYE')?._sum.runs ?? 0,
      legBye: extras.find((row) => row.extraType === 'LEG_BYE')?._sum.runs ?? 0
    };

    return {
      matchId,
      innings: state.innings,
      score: `${state.score}/${state.wickets}`,
      overs: state.overs,
      batting,
      bowling,
      fielding,
      extras: extrasRow,
      recentBalls: balls.slice(-6).map((ball) => ball.display || String(ball.runs))
    };
  }
};
