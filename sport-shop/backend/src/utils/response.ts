import { Response } from 'express';

export const ok = <T>(res: Response, data: T, status = 200, message?: string) =>
  res.status(status).json({ success: true, ...(message ? { message } : {}), data });
