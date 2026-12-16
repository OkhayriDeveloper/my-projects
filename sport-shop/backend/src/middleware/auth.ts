import { NextFunction, Request, Response } from 'express';

import { Role } from '../generated/client';

import { prisma } from '../config/prisma';

import { AppError } from '../utils/AppError';

import { asyncHandler } from '../utils/asyncHandler';

import { verifyAccessToken } from '../utils/tokens';

async function resolveUser(token: string) {
  const payload = verifyAccessToken(token);

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, role: true, isActive: true },
  });

  if (!user || !user.isActive) {
    throw new AppError('حساب کاربری فعال نیست', 401, 'USER_INACTIVE');
  }

  return { id: user.id, role: user.role };
}

/** ورود اجباری */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;

  if (!header?.startsWith('Bearer ')) {
    throw new AppError(
      'برای ادامه وارد حساب کاربری شوید',
      401,
      'UNAUTHORIZED',
    );
  }

  req.user = await resolveUser(header.slice(7));
  next();
});

/** ورود اختیاری (مثلاً برای سبد خرید مهمان) */
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;

  if (header?.startsWith('Bearer ')) {
    req.user = await resolveUser(header.slice(7));
  }

  next();
});

/** کنترل دسترسی بر اساس نقش */
export const requireRole =
  (...roles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(
        new AppError(
          'برای ادامه وارد حساب کاربری شوید',
          401,
          'UNAUTHORIZED',
        ),
      );
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          'شما اجازه دسترسی به این بخش را ندارید',
          403,
          'FORBIDDEN',
        ),
      );
    }

    next();
  };