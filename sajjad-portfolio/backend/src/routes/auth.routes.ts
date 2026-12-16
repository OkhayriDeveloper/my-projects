import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { loginAdmin } from "../controllers/auth.controller.js";

const router = Router();

// محدودیت تلاش‌های ورود مدیر
const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "تعداد تلاش‌های ورود بیش از حد مجاز است. لطفاً ۱۵ دقیقه دیگر تلاش کنید.",
  },
});
router.post("/login", loginRateLimiter, loginAdmin);
export default router;
