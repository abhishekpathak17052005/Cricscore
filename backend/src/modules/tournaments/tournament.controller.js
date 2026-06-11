import { createCrudController } from '../common/crudController.js';
import { tournamentService } from './tournament.service.js';

export const tournamentController = createCrudController(tournamentService);
