import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { reportController } from './report.controller.js';

const router = Router();

router.get('/matches/:matchId/scorecard', authenticate, reportController.scorecard);
router.get('/tournaments/:tournamentId', authenticate, reportController.tournament);
router.get('/tournaments/:tournamentId/points', authenticate, reportController.points);
router.get('/tournaments/:tournamentId/statistics', authenticate, reportController.statistics);

export default router;
