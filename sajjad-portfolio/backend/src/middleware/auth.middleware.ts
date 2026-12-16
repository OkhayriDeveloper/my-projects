import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

export interface AuthRequest extends Request {
  adminId?: number;
}
export async function authenticateAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      message: "ابتدا وارد حساب مدیر شوید",
    });
    return;
  }
  const token = authorization.slice(7).trim();
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) {
    res.status(401).json({
      success: false,
      message: "توکن معتبر نیست",
    });
    return;
  }
  let adminId: number;
  let adminUpdatedAt: number;

  // بررسی امضا و اعتبار توکن
  try {
    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });
    if (
      typeof decoded === "string" ||
      typeof decoded.adminId !== "number" ||
      !Number.isInteger(decoded.adminId) ||
      decoded.adminId <= 0 ||
      typeof decoded.adminUpdatedAt !== "number" ||
      !Number.isFinite(decoded.adminUpdatedAt)
    ) {
      res.status(401).json({
        success: false,
        message: "توکن معتبر نیست",
      });
      return;
    }
    adminId = decoded.adminId;
    adminUpdatedAt = decoded.adminUpdatedAt;
  } catch {
    res.status(401).json({
      success: false,
      message: "نشست شما نامعتبر یا منقضی شده است",
    });
    return;
  }

  // بررسی وجود حساب مدیر و اعتبار زمان آخرین به‌روزرسانی
  try {
    const admin = await prisma.adminUser.findUnique({
      where: { id: adminId },
      select: {
        id: true,
        updatedAt: true,
      },
    });
    if (
      !admin ||
      admin.updatedAt.getTime() !== adminUpdatedAt
    ) {
      res.status(401).json({
        success: false,
        message: "اطلاعات حساب مدیر تغییر کرده است؛ دوباره وارد شوید",
      });
      return;
    }
    req.adminId = admin.id;
    next();
  } catch (error) {
    console.error("Admin authentication database check failed.");
    res.status(500).json({
      success: false,
      message: "خطای داخلی سرور",
    });
  }
}
