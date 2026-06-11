import { asyncHandler } from '../../utils/asyncHandler.js';
import { notificationsService } from './notifications.service.js';

export const notificationsController = {
  list: asyncHandler(async (req, res) => {
    const data = await notificationsService.list(req.params.tournamentId);
    res.json({ success: true, data });
  })
};
