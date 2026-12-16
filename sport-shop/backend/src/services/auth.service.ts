import bcrypt from 'bcrypt';

import { User } from '../generated/client';

import { prisma } from '../config/prisma';

import { env, isProd } from '../config/env';

import { AppError } from '../utils/AppError';

import {
  randomToken,
  sha256,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/tokens';

import type {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from '../validators/auth.validator';

const SALT_ROUNDS = 12;

const DAY_MS = 86_400_000;

// برای یکسان‌سازی زمان پاسخ وقتی کاربر وجود ندارد
// (جلوگیری از timing attack)
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', SALT_ROUNDS);

export const toPublicUser = (user: User) => {
  const { passwordHash: _omit, ...rest } = user;
  return rest;
};

const revokeAllTokens = (userId: string) =>
  prisma.refreshToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });

async function issueTokens(user: User) {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user.id);

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: sha256(refreshToken),
      expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_DAYS * DAY_MS),
    },
  });

  return { accessToken, refreshToken };
}

export async function register(input: RegisterInput) {
  const exists = await prisma.user.findFirst({
    where: {
      OR: [
        { email: input.email },
        ...(input.phone ? [{ phone: input.phone }] : []),
      ],
    },
    select: { id: true },
  });

  if (exists) {
    throw new AppError(
      'این ایمیل یا شماره موبایل قبلاً ثبت شده است',
      409,
      'USER_EXISTS',
    );
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      phone: input.phone,
      firstName: input.firstName,
      lastName: input.lastName,
      passwordHash,
    },
  });

  return {
    user: toPublicUser(user),
    ...(await issueTokens(user)),
  };
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  const valid = await bcrypt.compare(
    input.password,
    user?.passwordHash ?? DUMMY_HASH,
  );

  if (!user || !valid) {
    throw new AppError(
      'ایمیل یا رمز عبور اشتباه است',
      401,
      'INVALID_CREDENTIALS',
    );
  }

  if (!user.isActive) {
    throw new AppError(
      'حساب کاربری شما غیرفعال شده است',
      403,
      'USER_INACTIVE',
    );
  }

  return {
    user: toPublicUser(user),
    ...(await issueTokens(user)),
  };
}

// چرخش Refresh Token
// استفاده مجدد از توکن باطل‌شده، کل نشست‌های کاربر را باطل می‌کند
export async function refresh(token: string) {
  const userId = verifyRefreshToken(token);

  const record = await prisma.refreshToken.findUnique({
    where: { tokenHash: sha256(token) },
  });

  if (!record || record.userId !== userId) {
    throw new AppError(
      'نشست نامعتبر است؛ دوباره وارد شوید',
      401,
      'REFRESH_INVALID',
    );
  }

  if (record.revokedAt) {
    await revokeAllTokens(userId);

    throw new AppError(
      'نشست نامعتبر است؛ دوباره وارد شوید',
      401,
      'REFRESH_REUSED',
    );
  }

  if (record.expiresAt < new Date()) {
    throw new AppError(
      'نشست منقضی شده است؛ دوباره وارد شوید',
      401,
      'REFRESH_EXPIRED',
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user || !user.isActive) {
    throw new AppError(
      'حساب کاربری فعال نیست',
      401,
      'USER_INACTIVE',
    );
  }

  await prisma.refreshToken.update({
    where: { id: record.id },
    data: { revokedAt: new Date() },
  });

  return {
    user: toPublicUser(user),
    ...(await issueTokens(user)),
  };
}

export async function logout(token?: string) {
  if (!token) return;

  await prisma.refreshToken.updateMany({
    where: {
      tokenHash: sha256(token),
      revokedAt: null,
    },
    data: { revokedAt: new Date() },
  });
}

// در حالت development لینک بازیابی برگردانده می‌شود
// تا زمان اتصال سرویس ایمیل/پیامک
export async function forgotPassword(
  email: string,
): Promise<string | null> {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user || !user.isActive) return null;

  await prisma.passwordResetToken.updateMany({
    where: {
      userId: user.id,
      usedAt: null,
    },
    data: { usedAt: new Date() },
  });

  const token = randomToken(32);

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash: sha256(token),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  });

  const link = `${env.CLIENT_URL.split(',')[0].trim()}/reset-password?token=${token}`;

  if (!isProd) {
    console.log(`🔑 لینک بازیابی رمز برای ${email}: ${link}`);
  }

  return isProd ? null : link;
}

export async function resetPassword(
  token: string,
  newPassword: string,
) {
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: sha256(token) },
  });

  if (
    !record ||
    record.usedAt ||
    record.expiresAt < new Date()
  ) {
    throw new AppError(
      'لینک بازیابی نامعتبر یا منقضی شده است',
      400,
      'RESET_INVALID',
    );
  }

  const passwordHash = await bcrypt.hash(
    newPassword,
    SALT_ROUNDS,
  );

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    }),

    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),

    prisma.refreshToken.updateMany({
      where: {
        userId: record.userId,
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    }),
  ]);
}

export async function changePassword(
  userId: string,
  input: ChangePasswordInput,
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError(
      'کاربر پیدا نشد',
      404,
      'NOT_FOUND',
    );
  }

  if (
    !(await bcrypt.compare(
      input.currentPassword,
      user.passwordHash,
    ))
  ) {
    throw new AppError(
      'رمز عبور فعلی اشتباه است',
      400,
      'WRONG_PASSWORD',
    );
  }

  if (input.currentPassword === input.newPassword) {
    throw new AppError(
      'رمز عبور جدید باید با رمز فعلی متفاوت باشد',
      400,
      'SAME_PASSWORD',
    );
  }

  const passwordHash = await bcrypt.hash(
    input.newPassword,
    SALT_ROUNDS,
  );

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });

  await revokeAllTokens(userId);

  return {
    user: toPublicUser(updated),
    ...(await issueTokens(updated)),
  };
}

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError(
      'کاربر پیدا نشد',
      404,
      'NOT_FOUND',
    );
  }

  return toPublicUser(user);
}

export async function updateProfile(
  userId: string,
  input: UpdateProfileInput,
) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: input,
  });

  return toPublicUser(user);
}