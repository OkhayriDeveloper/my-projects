
import { Router } from "express";

import {
  getProjects,
  getProjectById,
  getAllAdminProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../controllers/project.controller.js";

import { authenticateAdmin } from "../middleware/auth.middleware.js";

const router = Router();

// دریافت پروژه‌های منتشرشده
router.get("/", getProjects);

// دریافت همه پروژه‌ها برای مدیر
router.get("/admin/all", authenticateAdmin, getAllAdminProjects);

// دریافت یک پروژه منتشرشده
router.get("/:id", getProjectById);

// عملیات مخصوص مدیر
router.post("/", authenticateAdmin, createProject);
router.put("/:id", authenticateAdmin, updateProject);
router.delete("/:id", authenticateAdmin, deleteProject);

export default router;
