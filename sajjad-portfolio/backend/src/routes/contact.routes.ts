
import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
  getContactMessages,
  getContactMessageById,
  createContactMessage,
  markContactMessageAsRead,
  deleteContactMessage,
} from "../controllers/contact.controller.js";

import { authenticateAdmin } from "../middleware/auth.middleware.js";

const router = Router();

// محدودیت ارسال پیام توسط بازدیدکنندگان
const contactRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "تعداد پیام‌های ارسالی بیش از حد مجاز است. لطفاً یک ساعت دیگر تلاش کنید.",
  },
});

// ارسال پیام توسط بازدیدکننده
router.post("/", contactRateLimiter, createContactMessage);

// مسیرهای مخصوص مدیر
router.get("/", authenticateAdmin, getContactMessages);
router.get("/:id", authenticateAdmin, getContactMessageById);
router.patch("/:id/read", authenticateAdmin, markContactMessageAsRead);
router.delete("/:id", authenticateAdmin, deleteContactMessage);

export default router;
