import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import { authController } from './auth.controller.js';

const router = Router();

router.post('/register-admin', authController.registerAdmin);
router.post('/login', authController.login);
router.get('/me', authenticate, authController.me);
router.get('/users', authenticate, authorize('ADMIN'), authController.users);

export default router;
