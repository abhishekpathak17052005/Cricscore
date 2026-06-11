import { createCrudService } from '../common/crudService.js';
import { tournamentRepository } from './tournament.repository.js';

export const tournamentService = createCrudService(tournamentRepository);
