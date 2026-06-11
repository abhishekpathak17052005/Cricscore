import { asyncHandler } from '../../utils/asyncHandler.js';
import { awardsService } from './awards.service.js';

export const awardsController = {
  list: asyncHandler(async (req, res) => {
    const data = await awardsService.list(req.params.tournamentId);
    res.json({ success: true, data });
  }),
  compute: asyncHandler(async (req, res) => {
    const data = await awardsService.compute(req.params.tournamentId);
    res.json({ success: true, data });
  })
};
