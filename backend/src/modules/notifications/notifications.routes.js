import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { notificationsController } from './notifications.controller.js';

const router = Router();

router.get('/tournaments/:tournamentId', authenticate, notificationsController.list);

export default router;
