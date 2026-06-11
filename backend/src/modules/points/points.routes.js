import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { pointsController } from './points.controller.js';

const router = Router();

router.get('/tournaments/:tournamentId', authenticate, pointsController.list);
router.post('/tournaments/:tournamentId/recalculate', authenticate, pointsController.recalculate);

export default router;
