import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { statisticsController } from './statistics.controller.js';

const router = Router();

router.get('/tournaments/:tournamentId/summary', authenticate, statisticsController.summary);

export default router;
