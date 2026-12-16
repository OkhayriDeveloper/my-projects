import { Router } from "express";
import {
  getSiteProfile,
  updateSiteProfile,
} from "../controllers/profile.controller.js";
import { authenticateAdmin } from "../middleware/auth.middleware.js";

const router = Router();

// دریافت اطلاعات عمومی پروفایل
router.get("/", getSiteProfile);

// ویرایش اطلاعات پروفایل
router.put("/", authenticateAdmin, updateSiteProfile);

export default router;
