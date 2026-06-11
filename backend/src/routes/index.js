import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes.js';
import tournamentRoutes from '../modules/tournaments/tournament.routes.js';
import teamRoutes from '../modules/teams/team.routes.js';
import playerRoutes from '../modules/players/player.routes.js';
import matchRoutes from '../modules/matches/match.routes.js';
import scoringRoutes from '../modules/scoring/scoring.routes.js';
import statisticsRoutes from '../modules/statistics/statistics.routes.js';
import pointsRoutes from '../modules/points/points.routes.js';
import awardsRoutes from '../modules/awards/awards.routes.js';
import reportRoutes from '../modules/reports/report.routes.js';
import notificationsRoutes from '../modules/notifications/notifications.routes.js';
import searchRoutes from '../modules/search/search.routes.js';
import liveScoringRoutes from '../modules/liveScoring/liveScoring.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/tournaments', tournamentRoutes);
router.use('/teams', teamRoutes);
router.use('/players', playerRoutes);
router.use('/matches', matchRoutes);
router.use('/scoring', scoringRoutes);
router.use('/statistics', statisticsRoutes);
router.use('/points', pointsRoutes);
router.use('/awards', awardsRoutes);
router.use('/reports', reportRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/search', searchRoutes);
router.use('/live-scoring', liveScoringRoutes);

export default router;
