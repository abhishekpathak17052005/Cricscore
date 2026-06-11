import { createCrudController } from '../common/crudController.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { matchService } from './match.service.js';

const crud = createCrudController(matchService);

export const matchController = {
  ...crud,
  schedule: asyncHandler(async (req, res) => {
    const data = await matchService.schedule(req.body);
    res.status(201).json({ success: true, data });
  }),
  startLive: asyncHandler(async (req, res) => {
    const data = await matchService.startLive(req.params.id);
    res.json({ success: true, data });
  }),
  completeMatch: asyncHandler(async (req, res) => {
    const data = await matchService.completeMatch(req.params.id, req.body);
    res.json({ success: true, data });
  }),
  summary: asyncHandler(async (req, res) => {
    const data = await matchService.summary(req.params.id);
    res.json({ success: true, data });
  })
};
