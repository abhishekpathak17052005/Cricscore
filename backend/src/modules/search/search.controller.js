import { asyncHandler } from '../../utils/asyncHandler.js';
import { searchService } from './search.service.js';

export const searchController = {
  search: asyncHandler(async (req, res) => {
    const data = await searchService.search(req.query.q || '', req.query.tournamentId || null);
    res.json({ success: true, data });
  })
};
