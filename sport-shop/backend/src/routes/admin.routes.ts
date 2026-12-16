
import { Router } from "express";
import { Role } from "../generated/client";

import { requireAuth, requireRole } from "../middleware/auth";
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../services/product.service";

const router = Router();

// تمام مسیرهای مدیریت فقط برای مدیران مجاز هستند
router.use(
  requireAuth,
  requireRole(Role.ADMIN, Role.SUPER_ADMIN),
);

// بررسی دسترسی مدیر
router.get("/ping", (req, res) => {
  return res.json({
    success: true,
    data: {
      message: "دسترسی ادمین تأیید شد",
      role: req.user!.role,
    },
  });
});

// دریافت فهرست محصولات برای پنل مدیریت
router.get("/products", async (_req, res) => {
  try {
    const products = await getProducts();

    return res.json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error("Admin get products error:", error);

    return res.status(500).json({
      success: false,
      message: "خطا در دریافت محصولات",
    });
  }
});

// دریافت یک محصول برای ویرایش
router.get("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "شناسه محصول نامعتبر است",
      });
    }

    const product = await getProductById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "محصول پیدا نشد",
      });
    }

    return res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("Admin get product error:", error);

    return res.status(500).json({
      success: false,
      message: "خطا در دریافت محصول",
    });
  }
});

// افزودن محصول
router.post("/products", async (req, res) => {
  try {
    const product = await createProduct(req.body);

    return res.status(201).json({
      success: true,
      data: product,
      message: "محصول با موفقیت ثبت شد",
    });
  } catch (error) {
    console.error("Admin create product error:", error);

    return res.status(400).json({
      success: false,
      message:
        "ثبت محصول انجام نشد؛ اطلاعات، شناسه برند و دسته‌بندی را بررسی کن.",
    });
  }
});

// ویرایش محصول
router.put("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "شناسه محصول نامعتبر است",
      });
    }

    const product = await updateProduct(id, req.body);

    return res.json({
      success: true,
      data: product,
      message: "محصول با موفقیت ویرایش شد",
    });
  } catch (error) {
    console.error("Admin update product error:", error);

    return res.status(400).json({
      success: false,
      message:
        "ویرایش محصول انجام نشد؛ اطلاعات یا شناسه محصول را بررسی کن.",
    });
  }
});

// حذف محصول
router.delete("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "شناسه محصول نامعتبر است",
      });
    }

    await deleteProduct(id);

    return res.json({
      success: true,
      message: "محصول با موفقیت حذف شد",
    });
  } catch (error) {
    console.error("Admin delete product error:", error);

    return res.status(400).json({
      success: false,
      message: "حذف محصول انجام نشد؛ ممکن است محصول وجود نداشته باشد.",
    });
  }
});

export default router;
