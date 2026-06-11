import { asyncHandler } from '../../utils/asyncHandler.js';
import { liveScoringService } from './liveScoring.service.js';

export const liveScoringController = {
  initialize: asyncHandler(async (req, res) => {
    const data = await liveScoringService.initialize(req.params.matchId, req.body);
    res.status(201).json({ success: true, data });
  }),
  state: asyncHandler(async (req, res) => {
    const data = await liveScoringService.getState(req.params.matchId);
    res.json({ success: true, data });
  }),
  recordBall: asyncHandler(async (req, res) => {
    const data = await liveScoringService.recordBall(req.params.matchId, req.body);
    res.status(201).json({ success: true, data });
  }),
  nextBowler: asyncHandler(async (req, res) => {
    const data = await liveScoringService.selectNextBowler(req.params.matchId, req.body);
    res.json({ success: true, data });
  }),
  undo: asyncHandler(async (req, res) => {
    const data = await liveScoringService.undoLastBall(req.params.matchId);
    res.json({ success: true, data });
  }),
  scorecard: asyncHandler(async (req, res) => {
    const data = await liveScoringService.scorecard(req.params.matchId);
    res.json({ success: true, data });
  })
};
