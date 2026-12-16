import crypto from 'crypto';

import jwt from 'jsonwebtoken';

import { Role } from '../generated/client';

import { env } from '../config/env';

import { AppError } from './AppError';

export interface AccessPayload {
  sub: string;
  role: Role;
}

export const signAccessToken = (user: { id: string; role: Role }) =>
  jwt.sign({ role: user.role }, env.JWT_SECRET, {
    subject: user.id,
    algorithm: 'HS256',
    expiresIn: env.JWT_ACCESS_EXPIRES as jwt.SignOptions['expiresIn'],
  });

export const verifyAccessToken = (token: string): AccessPayload => {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ['HS256'],
    }) as jwt.JwtPayload;

    return {
      sub: String(payload.sub),
      role: payload.role as Role,
    };
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw new AppError(
        'نشست شما منقضی شده است',
        401,
        'TOKEN_EXPIRED',
      );
    }

    throw new AppError('توکن نامعتبر است', 401, 'TOKEN_INVALID');
  }
};

export const signRefreshToken = (userId: string) =>
  jwt.sign({}, env.JWT_REFRESH_SECRET, {
    subject: userId,
    jwtid: crypto.randomUUID(),
    algorithm: 'HS256',
    expiresIn: env.REFRESH_TOKEN_DAYS * 86400,
  });

export const verifyRefreshToken = (token: string): string => {
  try {
    const payload = jwt.verify(token, env.JWT_REFRESH_SECRET, {
      algorithms: ['HS256'],
    }) as jwt.JwtPayload;

    return String(payload.sub);
  } catch {
    throw new AppError(
      'نشست نامعتبر است؛ دوباره وارد شوید',
      401,
      'REFRESH_INVALID',
    );
  }
};

export const sha256 = (value: string) =>
  crypto.createHash('sha256').update(value).digest('hex');

export const randomToken = (bytes = 32) =>
  crypto.randomBytes(bytes).toString('hex');