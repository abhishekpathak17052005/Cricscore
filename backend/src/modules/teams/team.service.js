import { createCrudService } from '../common/crudService.js';
import { teamRepository } from './team.repository.js';

export const teamService = createCrudService(teamRepository);
