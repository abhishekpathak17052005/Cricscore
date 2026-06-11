import { createCrudController } from '../common/crudController.js';
import { playerService } from './player.service.js';

export const playerController = createCrudController(playerService);
