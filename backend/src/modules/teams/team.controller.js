import { createCrudController } from '../common/crudController.js';
import { teamService } from './team.service.js';

export const teamController = createCrudController(teamService);
