import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { awardsController } from './awards.controller.js';

const router = Router();

router.get('/tournaments/:tournamentId', authenticate, awardsController.list);
router.post('/tournaments/:tournamentId/compute', authenticate, awardsController.compute);

export default router;
