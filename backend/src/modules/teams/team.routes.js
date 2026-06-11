import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import { teamController } from './team.controller.js';

const router = Router();

router.get('/', authenticate, teamController.list);
router.get('/:id', authenticate, teamController.getById);
router.post('/', authenticate, authorize('ADMIN'), teamController.create);
router.patch('/:id', authenticate, authorize('ADMIN'), teamController.update);
router.delete('/:id', authenticate, authorize('ADMIN'), teamController.remove);

export default router;
