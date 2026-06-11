import prisma from '../../config/prisma.js';

export const notificationsService = {
  list: async (tournamentId) => {
    const matches = await prisma.match.findMany({ where: { tournamentId }, include: { innings: { include: { ballByBall: { orderBy: { createdAt: 'desc' }, take: 10 } } }, teamA: true, teamB: true }, orderBy: { updatedAt: 'desc' }, take: 10 });
    const notifications = [];

    for (const match of matches) {
      if (match.status === 'LIVE') {
        notifications.push({ id: `${match.id}-live`, type: 'MATCH_STARTED', message: `${match.teamA.name} vs ${match.teamB.name} is live now`, matchId: match.id });
      }
      for (const innings of match.innings) {
        for (const ball of innings.ballByBall) {
          if (ball.eventType === 'WICKET') {
            notifications.push({ id: ball.id, type: 'WICKET', message: `Wicket in ${match.teamA.name} vs ${match.teamB.name}`, matchId: match.id });
          }
          if (innings.totalRuns >= 100) {
            notifications.push({ id: `${innings.id}-100`, type: 'MILESTONE', message: `${match.teamA.name} crossed ${innings.totalRuns} runs`, matchId: match.id });
          }
        }
      }
      if (match.status === 'COMPLETED') {
        notifications.push({ id: `${match.id}-result`, type: 'MATCH_RESULT', message: match.resultSummary || match.resultText || 'Match completed', matchId: match.id });
      }
    }

    return notifications.slice(0, 50);
  }
};
