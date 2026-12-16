
import type { Request, Response } from "express";
import { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";

const allowedFields = new Set([
  "titleFa",
  "titleEn",
  "sortOrder",
  "isActive",
]);

function isValidBody(body: unknown): body is Record<string, unknown> {
  return typeof body === "object" && body !== null && !Array.isArray(body);
}

function hasUnknownFields(body: Record<string, unknown>) {
  return Object.keys(body).some((field) => !allowedFields.has(field));
}

function getValidId(value: string | string[] | undefined) {
  if (typeof value !== "string") return null;
  if (!/^[1-9]\d*$/.test(value)) return null;

  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

function isUniqueConstraintError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

// دریافت آیتم‌های فعال درباره من
export async function getAboutItems(_req: Request, res: Response) {
  try {
    const items = await prisma.aboutItem.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });

    res.json({
      success: true,
      data: items,
    });
  } catch {
    console.error("Failed to fetch about items.");

    res.status(500).json({
      success: false,
      message: "خطا در دریافت آیتم‌های درباره من",
    });
  }
}

// افزودن آیتم
export async function createAboutItem(req: Request, res: Response) {
  try {
    if (!isValidBody(req.body)) {
      res.status(400).json({
        success: false,
        message: "ساختار اطلاعات ارسالی معتبر نیست",
      });
      return;
    }

    const body = req.body;

    if (hasUnknownFields(body)) {
      res.status(400).json({
        success: false,
        message: "اطلاعات ارسالی شامل فیلد غیرمجاز است",
      });
      return;
    }

    const { titleFa, titleEn, sortOrder } = body;

    if (
      typeof titleFa !== "string" ||
      !titleFa.trim() ||
      typeof titleEn !== "string" ||
      !titleEn.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "عنوان فارسی و انگلیسی الزامی هستند",
      });
      return;
    }

    if (
      titleFa.trim().length > 200 ||
      titleEn.trim().length > 200
    ) {
      res.status(400).json({
        success: false,
        message: "طول عنوان نباید بیشتر از ۲۰۰ کاراکتر باشد",
      });
      return;
    }

    if (
      sortOrder !== undefined &&
      (!Number.isSafeInteger(sortOrder) || (sortOrder as number) < 0)
    ) {
      res.status(400).json({
        success: false,
        message: "ترتیب نمایش معتبر نیست",
      });
      return;
    }

    const item = await prisma.aboutItem.create({
      data: {
        titleFa: titleFa.trim(),
        titleEn: titleEn.trim(),
        sortOrder: (sortOrder as number | undefined) ?? 0,
      },
    });

    res.status(201).json({
      success: true,
      message: "آیتم با موفقیت اضافه شد",
      data: item,
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      res.status(409).json({
        success: false,
        message: "این آیتم قبلاً ثبت شده است",
      });
      return;
    }

    console.error("Failed to create about item.");

    res.status(500).json({
      success: false,
      message: "خطا در افزودن آیتم",
    });
  }
}

// ویرایش آیتم
export async function updateAboutItem(req: Request, res: Response) {
  try {
    const id = getValidId(req.params.id);

    if (id === null) {
      res.status(400).json({
        success: false,
        message: "شناسه آیتم معتبر نیست",
      });
      return;
    }

    if (!isValidBody(req.body)) {
      res.status(400).json({
        success: false,
        message: "ساختار اطلاعات ارسالی معتبر نیست",
      });
      return;
    }

    const body = req.body;

    if (hasUnknownFields(body)) {
      res.status(400).json({
        success: false,
        message: "اطلاعات ارسالی شامل فیلد غیرمجاز است",
      });
      return;
    }

    const existingItem = await prisma.aboutItem.findUnique({
      where: { id },
    });

    if (!existingItem) {
      res.status(404).json({
        success: false,
        message: "آیتم پیدا نشد",
      });
      return;
    }

    for (const field of ["titleFa", "titleEn"] as const) {
      const value = body[field];

      if (
        value !== undefined &&
        (typeof value !== "string" ||
          !value.trim() ||
          value.trim().length > 200)
      ) {
        res.status(400).json({
          success: false,
          message: `مقدار یا طول عنوان ${field} معتبر نیست`,
        });
        return;
      }
    }

    if (
      body.sortOrder !== undefined &&
      (!Number.isSafeInteger(body.sortOrder) ||
        (body.sortOrder as number) < 0)
    ) {
      res.status(400).json({
        success: false,
        message: "ترتیب نمایش معتبر نیست",
      });
      return;
    }

    if (
      body.isActive !== undefined &&
      typeof body.isActive !== "boolean"
    ) {
      res.status(400).json({
        success: false,
        message: "وضعیت آیتم معتبر نیست",
      });
      return;
    }

    const data: Prisma.AboutItemUpdateInput = {};

    if (body.titleFa !== undefined) {
      data.titleFa = (body.titleFa as string).trim();
    }

    if (body.titleEn !== undefined) {
      data.titleEn = (body.titleEn as string).trim();
    }

    if (body.sortOrder !== undefined) {
      data.sortOrder = body.sortOrder as number;
    }

    if (body.isActive !== undefined) {
      data.isActive = body.isActive as boolean;
    }

    if (Object.keys(data).length === 0) {
      res.status(400).json({
        success: false,
        message: "اطلاعات معتبری برای ویرایش ارسال نشده است",
      });
      return;
    }

    const item = await prisma.aboutItem.update({
      where: { id },
      data,
    });

    res.json({
      success: true,
      message: "آیتم با موفقیت ویرایش شد",
      data: item,
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      res.status(409).json({
        success: false,
        message: "این آیتم قبلاً ثبت شده است",
      });
      return;
    }

    console.error("Failed to update about item.");

    res.status(500).json({
      success: false,
      message: "خطا در ویرایش آیتم",
    });
  }
}

// حذف آیتم
export async function deleteAboutItem(req: Request, res: Response) {
  try {
    const id = getValidId(req.params.id);

    if (id === null) {
      res.status(400).json({
        success: false,
        message: "شناسه آیتم معتبر نیست",
      });
      return;
    }

    const existingItem = await prisma.aboutItem.findUnique({
      where: { id },
    });

    if (!existingItem) {
      res.status(404).json({
        success: false,
        message: "آیتم پیدا نشد",
      });
      return;
    }

    await prisma.aboutItem.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: "آیتم با موفقیت حذف شد",
    });
  } catch {
    console.error("Failed to delete about item.");

    res.status(500).json({
      success: false,
      message: "خطا در حذف آیتم",
    });
  }
}
