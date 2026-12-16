import * as authService from '../services/auth.service';
import { asyncHandler } from '../utils/asyncHandler';
import { ok } from '../utils/response';

export const getMe = asyncHandler(async (req, res) => {
  ok(res, await authService.getProfile(req.user!.id));
});

export const updateMe = asyncHandler(async (req, res) => {
  ok(res, await authService.updateProfile(req.user!.id, req.body), 200, 'اطلاعات شما به‌روزرسانی شد');
});
