import { Response } from 'express';
import { env, isProd } from '../config/env';
import * as authService from '../services/auth.service';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { ok } from '../utils/response';

export const REFRESH_COOKIE = 'refresh_token';

const baseCookie = {
  httpOnly: true,
  secure: isProd,
  sameSite: 'lax' as const,
  path: '/api/auth',
};

const setRefreshCookie = (res: Response, token: string) =>
  res.cookie(REFRESH_COOKIE, token, { ...baseCookie, maxAge: env.REFRESH_TOKEN_DAYS * 86_400_000 });

const clearRefreshCookie = (res: Response) => res.clearCookie(REFRESH_COOKIE, baseCookie);

export const register = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.register(req.body);
  setRefreshCookie(res, refreshToken);
  ok(res, { user, accessToken }, 201, 'ثبت‌نام با موفقیت انجام شد');
});

export const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.login(req.body);
  setRefreshCookie(res, refreshToken);
  ok(res, { user, accessToken }, 200, 'با موفقیت وارد شدید');
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE] as string | undefined;
  if (!token) throw new AppError('نشست یافت نشد؛ وارد شوید', 401, 'REFRESH_MISSING');
  try {
    const { user, accessToken, refreshToken } = await authService.refresh(token);
    setRefreshCookie(res, refreshToken);
    ok(res, { user, accessToken });
  } catch (err) {
    clearRefreshCookie(res);
    throw err;
  }
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.cookies?.[REFRESH_COOKIE]);
  clearRefreshCookie(res);
  ok(res, null, 200, 'با موفقیت خارج شدید');
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const devLink = await authService.forgotPassword(req.body.email);
  // پاسخ همیشه یکسان است تا وجود/عدم وجود ایمیل فاش نشود
  ok(
    res,
    devLink ? { devResetLink: devLink } : null,
    200,
    'اگر این ایمیل ثبت شده باشد، لینک بازیابی رمز عبور برای شما ارسال می‌شود',
  );
});

export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body.token, req.body.password);
  ok(res, null, 200, 'رمز عبور با موفقیت تغییر کرد؛ اکنون وارد شوید');
});

export const changePassword = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.changePassword(req.user!.id, req.body);
  setRefreshCookie(res, refreshToken);
  ok(res, { user, accessToken }, 200, 'رمز عبور با موفقیت تغییر کرد');
});
