
import { Router } from "express";

import { authenticateAdmin } from "../middleware/auth.middleware.js";

import {
  getAdminProfile,
  getDashboardStats,
} from "../controllers/admin.controller.js";

const router = Router();

// دریافت اطلاعات مدیر
router.get("/profile", authenticateAdmin, getAdminProfile);

// دریافت آمار داشبورد
router.get("/dashboard", authenticateAdmin, getDashboardStats);

export default router;
