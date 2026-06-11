import { PrismaClient, UserRole, PlayerRole, TossDecision, MatchStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const teams = [
  { name: 'Varad Strikers', color: '#0F4C81', ownerName: 'Varad Group', logoUrl: 'https://placehold.co/200x200/0F4C81/FFFFFF/png?text=VS' },
  { name: 'Royal Tigers Cricket Club', color: '#D4AF37', ownerName: 'Royal Sports', logoUrl: 'https://placehold.co/200x200/D4AF37/000000/png?text=RT' },
  { name: 'Simba Warriors', color: '#111827', ownerName: 'Simba Holdings', logoUrl: 'https://placehold.co/200x200/111827/D4AF37/png?text=SW' },
  { name: 'Sai Fire Blasters', color: '#B91C1C', ownerName: 'Sai Enterprises', logoUrl: 'https://placehold.co/200x200/B91C1C/FFFFFF/png?text=SFB' },
  { name: 'United Nations Cricket Club', color: '#1D4ED8', ownerName: 'UN Cricket Board', logoUrl: 'https://placehold.co/200x200/1D4ED8/FFFFFF/png?text=UN' },
  { name: 'United Champions', color: '#047857', ownerName: 'United Sports', logoUrl: 'https://placehold.co/200x200/047857/FFFFFF/png?text=UC' }
];

const playerRoles = [PlayerRole.BATSMAN, PlayerRole.BOWLER, PlayerRole.ALL_ROUNDER, PlayerRole.WICKET_KEEPER];

async function main() {
  await prisma.award.deleteMany();
  await prisma.pointsTable.deleteMany();
  await prisma.ballEvent.deleteMany();
  await prisma.matchState.deleteMany();
  await prisma.ballByBall.deleteMany();
  await prisma.fieldingStats.deleteMany();
  await prisma.bowlingStats.deleteMany();
  await prisma.battingStats.deleteMany();
  await prisma.innings.deleteMany();
  await prisma.match.deleteMany();
  await prisma.player.deleteMany();
  await prisma.team.deleteMany();
  await prisma.tournament.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash('Password@123', 10);
  const admin = await prisma.user.create({
    data: { name: 'HPL Admin', email: 'admin@hpl.local', password, role: UserRole.ADMIN }
  });
  await prisma.user.create({
    data: { name: 'HPL Scorer', email: 'scorer@hpl.local', password, role: UserRole.SCORER }
  });
  await prisma.user.create({
    data: { name: 'HPL Viewer', email: 'viewer@hpl.local', password, role: UserRole.VIEWER }
  });

  const tournament = await prisma.tournament.create({
    data: {
      name: 'Hrushikesh Premier League',
      season: '2026',
      venue: 'HPL Stadium',
      startDate: new Date('2026-06-01'),
      endDate: new Date('2026-06-30'),
      description: 'Demo tournament seeded for the HPL platform.',
      status: 'ACTIVE',
      createdById: admin.id
    }
  });

  const createdTeams = [];
  for (const team of teams) {
    const record = await prisma.team.create({
      data: { tournamentId: tournament.id, ...team }
    });
    createdTeams.push(record);
    await prisma.pointsTable.create({
      data: { tournamentId: tournament.id, teamId: record.id }
    });
  }

  for (let teamIndex = 0; teamIndex < createdTeams.length; teamIndex += 1) {
    const team = createdTeams[teamIndex];
    for (let playerIndex = 1; playerIndex <= 11; playerIndex += 1) {
      await prisma.player.create({
        data: {
          tournamentId: tournament.id,
          teamId: team.id,
          fullName: `${team.name} Player ${playerIndex}`,
          jerseyNumber: teamIndex * 11 + playerIndex,
          role: playerRoles[(playerIndex - 1) % playerRoles.length],
          avatarUrl: `https://placehold.co/128x128/${team.color.replace('#', '')}/FFFFFF/png?text=${playerIndex}`
        }
      });
    }
  }

  const matches = [
    { teamAIndex: 0, teamBIndex: 1, status: MatchStatus.COMPLETED, tossDecision: TossDecision.BAT },
    { teamAIndex: 2, teamBIndex: 3, status: MatchStatus.LIVE, tossDecision: TossDecision.BOWL },
    { teamAIndex: 4, teamBIndex: 5, status: MatchStatus.UPCOMING, tossDecision: TossDecision.BAT }
  ];

  for (const match of matches) {
    await prisma.match.create({
      data: {
        tournamentId: tournament.id,
        teamAId: createdTeams[match.teamAIndex].id,
        teamBId: createdTeams[match.teamBIndex].id,
        venue: tournament.venue,
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        overs: 20,
        status: match.status,
        tossDecision: match.tossDecision,
        tossWinnerTeamId: createdTeams[match.teamAIndex].id,
        winnerTeamId: match.status === MatchStatus.COMPLETED ? createdTeams[match.teamAIndex].id : null,
        winningTeamId: match.status === MatchStatus.COMPLETED ? createdTeams[match.teamAIndex].id : null,
        resultSummary: match.status === MatchStatus.COMPLETED ? 'Varad Strikers won by 18 runs' : null,
        resultText: match.status === MatchStatus.COMPLETED ? 'Varad Strikers won by 18 runs' : null
      }
    });
  }

  console.log('Seed complete for HPL');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
