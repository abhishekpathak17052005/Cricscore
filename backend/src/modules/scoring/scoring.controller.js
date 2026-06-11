import { asyncHandler } from '../../utils/asyncHandler.js';
import { scoringService } from './scoring.service.js';

export const scoringController = {
  scoreBall: asyncHandler(async (req, res) => {
    const data = await scoringService.scoreBall({ matchId: req.params.matchId, payload: req.body, userId: req.user?.id });
    res.status(201).json({ success: true, data });
  }),
  undoLastBall: asyncHandler(async (req, res) => {
    const data = await scoringService.undoLastBall(req.params.matchId);
    res.json({ success: true, data });
  }),
  summary: asyncHandler(async (req, res) => {
    const data = await scoringService.summary(req.params.matchId);
    res.json({ success: true, data });
  })
};
