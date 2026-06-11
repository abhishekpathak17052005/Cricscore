import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import { playerController } from './player.controller.js';

const router = Router();

router.get('/', authenticate, playerController.list);
router.get('/:id', authenticate, playerController.getById);
router.post('/', authenticate, authorize('ADMIN'), playerController.create);
router.patch('/:id', authenticate, authorize('ADMIN'), playerController.update);
router.delete('/:id', authenticate, authorize('ADMIN'), playerController.remove);

export default router;
