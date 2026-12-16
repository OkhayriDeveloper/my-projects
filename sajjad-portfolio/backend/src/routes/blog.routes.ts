import { Router } from "express";

import {
  getBlogPosts,
  getBlogPostById,
  getAllAdminBlogPosts,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
} from "../controllers/blog.controller.js";

import { authenticateAdmin } from "../middleware/auth.middleware.js";

const router = Router();

// دریافت مقالات منتشرشده برای عموم
router.get("/", getBlogPosts);

// دریافت تمام مقالات فقط برای مدیر
router.get("/admin/all", authenticateAdmin, getAllAdminBlogPosts);

// دریافت یک مقاله
router.get("/:id", getBlogPostById);

// افزودن مقاله
router.post("/", authenticateAdmin, createBlogPost);

// ویرایش مقاله
router.put("/:id", authenticateAdmin, updateBlogPost);

// حذف مقاله
router.delete("/:id", authenticateAdmin, deleteBlogPost);

export default router;