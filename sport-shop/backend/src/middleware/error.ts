import { ErrorRequestHandler, RequestHandler } from 'express';
import { Prisma } from '../generated/client';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError';

export const notFound: RequestHandler = (req, _res, next) => {
  next(new AppError(`مسیر ${req.originalUrl} پیدا نشد`, 404, 'NOT_FOUND'));
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    const errors = err.issues.map((i) => ({
      field: i.path.join('.'),
      message: i.message,
    }));

    return res.status(400).json({
      success: false,
      message: errors[0]?.message ?? 'اطلاعات ارسال‌شده نامعتبر است',
      code: 'VALIDATION_ERROR',
      errors,
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
      errors: err.details,
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({
        success: false,
        message: 'این مقدار قبلاً ثبت شده است',
        code: 'DUPLICATE',
      });
    }

    if (err.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'مورد درخواستی پیدا نشد',
        code: 'NOT_FOUND',
      });
    }
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'ساختار JSON ارسالی نامعتبر است',
      code: 'BAD_JSON',
    });
  }

  console.error(err);

  return res.status(500).json({
    success: false,
    message: 'خطای داخلی سرور رخ داد',
    code: 'INTERNAL_ERROR',
  });
};