
import { Router } from "express";
import {
  getProducts,
  getProductById,
} from "../services/product.service";

const router = Router();

// دریافت فهرست محصولات
router.get("/", async (_req, res) => {
  try {
    const products = await getProducts();

    return res.json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error("Get products error:", error);

    return res.status(500).json({
      success: false,
      message: "خطا در دریافت محصولات",
    });
  }
});

// دریافت جزئیات یک محصول
router.get("/:id", async (req, res) => {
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
    console.error("Get product error:", error);

    return res.status(500).json({
      success: false,
      message: "خطا در دریافت محصول",
    });
  }
});

export default router;
