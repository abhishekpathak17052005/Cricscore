import { asyncHandler } from '../../utils/asyncHandler.js';
import { statisticsService } from './statistics.service.js';

export const statisticsController = {
  summary: asyncHandler(async (req, res) => {
    const data = await statisticsService.summary(req.params.tournamentId);
    res.json({ success: true, data });
  })
};
