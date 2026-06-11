import { createCrudService } from '../common/crudService.js';
import { playerRepository } from './player.repository.js';

export const playerService = createCrudService(playerRepository);
