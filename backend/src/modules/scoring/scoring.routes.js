import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import { scoringController } from './scoring.controller.js';

const router = Router({ mergeParams: true });

router.get('/summary', authenticate, scoringController.summary);
router.post('/ball', authenticate, authorize('ADMIN', 'SCORER'), scoringController.scoreBall);
router.post('/undo', authenticate, authorize('ADMIN', 'SCORER'), scoringController.undoLastBall);

export default router;
