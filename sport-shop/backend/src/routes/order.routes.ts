import { Router } from "express";
import { prisma } from "../config/prisma";
import { requireAuth } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";

const router = Router();

type OrderItemInput = {
  productId: number;
  variantId: number;
  quantity: number;
};

type CreateOrderBody = {
  items: OrderItemInput[];
  receiverName: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  addressLine: string;
  notes?: string;
};

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

// ثبت سفارش جدید
router.post(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const body = req.body as CreateOrderBody;

    if (
      !isNonEmptyString(body.receiverName) ||
      !isNonEmptyString(body.phone) ||
      !isNonEmptyString(body.province) ||
      !isNonEmptyString(body.city) ||
      !isNonEmptyString(body.postalCode) ||
      !isNonEmptyString(body.addressLine)
    ) {
      throw new AppError(
        "اطلاعات گیرنده و آدرس را کامل وارد کنید",
        400,
        "INVALID_ADDRESS",
      );
    }

    if (
      !Array.isArray(body.items) ||
      body.items.length === 0 ||
      body.items.length > 100
    ) {
      throw new AppError(
        "سبد خرید خالی یا نامعتبر است",
        400,
        "INVALID_ITEMS",
      );
    }

    const items = body.items;

    for (const item of items) {
      if (
        !Number.isInteger(item.productId) ||
        item.productId <= 0 ||
        !Number.isInteger(item.variantId) ||
        item.variantId <= 0 ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0 ||
        item.quantity > 100
      ) {
        throw new AppError(
          "اطلاعات یکی از محصولات نامعتبر است",
          400,
          "INVALID_ITEM",
        );
      }
    }

    const variantIds = items.map((item) => item.variantId);

    if (new Set(variantIds).size !== variantIds.length) {
      throw new AppError(
        "محصول تکراری را در سبد خرید یکپارچه کنید",
        400,
        "DUPLICATE_VARIANT",
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      let subtotal = 0;

      const orderItems: {
        productId: number;
        variantId: number;
        productName: string;
        sku: string;
        unitPrice: number;
        quantity: number;
        lineTotal: number;
      }[] = [];

      // بررسی محصول، قیمت و موجودی از دیتابیس
      for (const item of items) {
        const variant = await tx.productVariant.findUnique({
          where: { id: item.variantId },
          include: { product: true },
        });

        if (
          !variant ||
          variant.productId !== item.productId ||
          !variant.product.isActive
        ) {
          throw new AppError(
            "یکی از محصولات یا تنوع انتخاب‌شده معتبر نیست",
            400,
            "PRODUCT_UNAVAILABLE",
          );
        }

        if (variant.stock < item.quantity) {
          throw new AppError(
            `موجودی محصول «${variant.product.name}» کافی نیست`,
            409,
            "INSUFFICIENT_STOCK",
          );
        }

        const unitPrice =
          variant.product.discountPrice ?? variant.product.price;

        if (!Number.isSafeInteger(unitPrice) || unitPrice < 0) {
          throw new AppError(
            "قیمت محصول معتبر نیست",
            400,
            "INVALID_PRICE",
          );
        }

        const lineTotal = unitPrice * item.quantity;

        if (!Number.isSafeInteger(lineTotal)) {
          throw new AppError(
            "مبلغ سفارش بیش از حد مجاز است",
            400,
            "INVALID_TOTAL",
          );
        }

        subtotal += lineTotal;

        if (!Number.isSafeInteger(subtotal)) {
          throw new AppError(
            "مبلغ سفارش بیش از حد مجاز است",
            400,
            "INVALID_TOTAL",
          );
        }

        orderItems.push({
          productId: variant.productId,
          variantId: variant.id,
          productName: variant.product.name,
          sku: variant.sku,
          unitPrice,
          quantity: item.quantity,
          lineTotal,
        });
      }

      // رزرو موجودی؛ اگر موجودی تغییر کرده باشد سفارش ثبت نمی‌شود
      for (const item of items) {
        const updated = await tx.productVariant.updateMany({
          where: {
            id: item.variantId,
            productId: item.productId,
            stock: { gte: item.quantity },
            product: { isActive: true },
          },
          data: {
            stock: { decrement: item.quantity },
          },
        });

        if (updated.count !== 1) {
          throw new AppError(
            "موجودی محصول تغییر کرده است؛ سبد خرید را دوباره بررسی کنید",
            409,
            "STOCK_CHANGED",
          );
        }
      }

      const shippingAmount = 0;
      const discountAmount = 0;
      const totalAmount = subtotal - discountAmount + shippingAmount;

      const order = await tx.order.create({
        data: {
          orderNumber: `SS-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)
            .toUpperCase()}`,
          userId: req.user!.id,
          status: "PENDING",
          paymentStatus: "PENDING",

          subtotal,
          discountAmount,
          shippingAmount,
          totalAmount,

          receiverName: body.receiverName.trim(),
          phone: body.phone.trim(),
          province: body.province.trim(),
          city: body.city.trim(),
          postalCode: body.postalCode.trim(),
          addressLine: body.addressLine.trim(),
          notes: isNonEmptyString(body.notes)
            ? body.notes.trim()
            : null,

          items: {
            create: orderItems,
          },
        },
        include: {
          items: true,
        },
      });

      return order;
    });

    return res.status(201).json({
      success: true,
      message: "سفارش با موفقیت ثبت شد",
      data: result,
    });
  }),
);

// مشاهده سفارش‌های حساب کاربری
router.get(
  "/my",
  requireAuth,
  asyncHandler(async (req, res) => {
    const orders = await prisma.order.findMany({
      where: {
        userId: req.user!.id,
      },
      include: {
        items: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json({
      success: true,
      data: orders,
    });
  }),
);

export default router;
