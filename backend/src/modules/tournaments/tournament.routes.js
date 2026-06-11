import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import { tournamentController } from './tournament.controller.js';

const router = Router();

router.get('/', authenticate, tournamentController.list);
router.get('/:id', authenticate, tournamentController.getById);
router.post('/', authenticate, authorize('ADMIN'), tournamentController.create);
router.patch('/:id', authenticate, authorize('ADMIN'), tournamentController.update);
router.delete('/:id', authenticate, authorize('ADMIN'), tournamentController.remove);

export default router;
