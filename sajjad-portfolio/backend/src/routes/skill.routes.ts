
import { Router } from "express";

import {
  getSkills,
  createSkill,
  updateSkill,
  deleteSkill,
} from "../controllers/skill.controller.js";

import { authenticateAdmin } from "../middleware/auth.middleware.js";

const router = Router();

// مسیر عمومی
router.get("/", getSkills);

// مسیرهای مخصوص مدیر
router.post("/", authenticateAdmin, createSkill);
router.put("/:id", authenticateAdmin, updateSkill);
router.delete("/:id", authenticateAdmin, deleteSkill);

export default router;
