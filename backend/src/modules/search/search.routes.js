import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { searchController } from './search.controller.js';

const router = Router();

router.get('/', authenticate, searchController.search);

export default router;
