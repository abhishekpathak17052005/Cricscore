import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import { liveScoringController } from './liveScoring.controller.js';

const router = Router();

router.post('/matches/:matchId/start', authenticate, authorize('ADMIN', 'SCORER'), liveScoringController.initialize);
router.get('/matches/:matchId/state', authenticate, liveScoringController.state);
router.post('/matches/:matchId/ball', authenticate, authorize('ADMIN', 'SCORER'), liveScoringController.recordBall);
router.post('/matches/:matchId/next-bowler', authenticate, authorize('ADMIN', 'SCORER'), liveScoringController.nextBowler);
router.post('/matches/:matchId/undo', authenticate, authorize('ADMIN', 'SCORER'), liveScoringController.undo);
router.get('/matches/:matchId/scorecard', authenticate, liveScoringController.scorecard);

export default router;
