import { asyncHandler } from '../../utils/asyncHandler.js';
import { authService } from './auth.service.js';

export const authController = {
  registerAdmin: asyncHandler(async (req, res) => {
    const data = await authService.registerAdmin(req.body);
    res.status(201).json({ success: true, data });
  }),
  login: asyncHandler(async (req, res) => {
    const data = await authService.login(req.body);
    res.json({ success: true, data });
  }),
  me: asyncHandler(async (req, res) => {
    res.json({ success: true, data: req.user });
  }),
  users: asyncHandler(async (req, res) => {
    const data = await authService.listUsers();
    res.json({ success: true, data });
  })
};
