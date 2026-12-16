import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

export async function loginAdmin(req: Request, res: Response) {
  try {
    const { email, password } = req.body ?? {};

    // بررسی نوع و خالی نبودن ورودی‌ها
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      res.status(400).json({
        success: false,
        message: "ایمیل و رمز عبور الزامی هستند",
      });
      return;
    }

    // بررسی طول ورودی‌ها
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (
  email.length > 254 ||
  password.length > 128 ||
  !emailPattern.test(email.trim())
) {
  res.status(400).json({
    success: false,
    message: "ایمیل یا رمز عبور معتبر نیست",
  });
  return;
}

    const admin = await prisma.adminUser.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    if (!admin) {
      res.status(401).json({
        success: false,
        message: "ایمیل یا رمز عبور اشتباه است",
      });
      return;
    }

    const passwordIsValid = await bcrypt.compare(
      password,
      admin.passwordHash
    );

    if (!passwordIsValid) {
      res.status(401).json({
        success: false,
        message: "ایمیل یا رمز عبور اشتباه است",
      });
      return;
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET is not configured");
    }

    const token = jwt.sign(
      {
        adminId: admin.id,
        adminUpdatedAt: admin.updatedAt.getTime(),
      },
      secret,
      {
        expiresIn: "1d",
        algorithm: "HS256",
      }
    );

    res.json({
      success: true,
      message: "ورود موفقیت‌آمیز بود",
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    console.error("Admin login failed due to an internal error.");

    res.status(500).json({
      success: false,
      message: "خطای داخلی سرور",
    });
  }
}
