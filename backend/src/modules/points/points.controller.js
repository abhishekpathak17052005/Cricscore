import { asyncHandler } from '../../utils/asyncHandler.js';
import { pointsService } from './points.service.js';

export const pointsController = {
  list: asyncHandler(async (req, res) => {
    const data = await pointsService.list(req.params.tournamentId);
    res.json({ success: true, data });
  }),
  recalculate: asyncHandler(async (req, res) => {
    const data = await pointsService.recalculate(req.params.tournamentId);
    res.json({ success: true, data });
  })
};
