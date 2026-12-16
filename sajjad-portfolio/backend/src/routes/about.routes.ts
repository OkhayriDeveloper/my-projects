import { Router } from "express";
import {
  getAboutItems,
  createAboutItem,
  updateAboutItem,
  deleteAboutItem,
} from "../controllers/about.controller.js";
import { authenticateAdmin } from "../middleware/auth.middleware.js";

const router = Router();

// دریافت عمومی آیتم‌ها
router.get("/", getAboutItems);

// مسیرهای مخصوص مدیر
router.post("/", authenticateAdmin, createAboutItem);
router.put("/:id", authenticateAdmin, updateAboutItem);
router.delete("/:id", authenticateAdmin, deleteAboutItem);

export default router;