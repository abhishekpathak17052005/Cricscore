import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import { matchController } from './match.controller.js';

const router = Router();

router.get('/', authenticate, matchController.list);
router.get('/:id', authenticate, matchController.getById);
router.get('/:id/summary', authenticate, matchController.summary);
router.post('/', authenticate, authorize('ADMIN'), matchController.create);
router.post('/schedule', authenticate, authorize('ADMIN'), matchController.schedule);
router.patch('/:id', authenticate, authorize('ADMIN'), matchController.update);
router.post('/:id/start', authenticate, authorize('ADMIN', 'SCORER'), matchController.startLive);
router.post('/:id/complete', authenticate, authorize('ADMIN', 'SCORER'), matchController.completeMatch);
router.delete('/:id', authenticate, authorize('ADMIN'), matchController.remove);

export default router;
