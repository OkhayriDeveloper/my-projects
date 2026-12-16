
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const allowedFields = new Set([
  "name",
  "category",
  "level",
  "icon",
  "descriptionFa",
  "descriptionEn",
  "sortOrder",
]);

function hasInvalidTextLength(value: unknown): boolean {
  return (
    value !== undefined &&
    value !== null &&
    (typeof value !== "string" || value.length > 10000)
  );
}

function hasUnknownFields(body: Record<string, unknown>): boolean {
  return Object.keys(body).some(
    (field) => !allowedFields.has(field)
  );
}

// دریافت مهارت‌ها
export async function getSkills(_req: Request, res: Response) {
  try {
    const skills = await prisma.skill.findMany({
      orderBy: { sortOrder: "asc" },
    });

    res.json({
      success: true,
      data: skills,
    });
  } catch {
    console.error("Failed to retrieve skills.");
    res.status(500).json({
      success: false,
      message: "خطا در دریافت مهارت‌ها",
    });
  }
}

// افزودن مهارت
export async function createSkill(req: Request, res: Response) {
  try {
    const body = req.body ?? {};

    if (
      typeof body !== "object" ||
      Array.isArray(body) ||
      body === null
    ) {
      res.status(400).json({
        success: false,
        message: "اطلاعات مهارت معتبر نیست",
      });
      return;
    }

    const {
      name,
      category,
      level,
      icon,
      descriptionFa,
      descriptionEn,
      sortOrder,
    } = body;

    if (hasUnknownFields(body)) {
      res.status(400).json({
        success: false,
        message: "فیلد غیرمجاز در درخواست وجود دارد",
      });
      return;
    }

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof category !== "string" ||
      !category.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "نام و دسته‌بندی مهارت الزامی هستند",
      });
      return;
    }

    const textFields = [
      name,
      category,
      icon,
      descriptionFa,
      descriptionEn,
    ];

    if (textFields.some(hasInvalidTextLength)) {
      res.status(400).json({
        success: false,
        message: "طول یا نوع یکی از فیلدهای متنی معتبر نیست",
      });
      return;
    }

    if (
      (level !== undefined &&
        (!Number.isInteger(level) || level < 0 || level > 100)) ||
      (sortOrder !== undefined &&
        (!Number.isInteger(sortOrder) || sortOrder < 0)) ||
      (icon != null && typeof icon !== "string") ||
      (descriptionFa != null && typeof descriptionFa !== "string") ||
      (descriptionEn != null && typeof descriptionEn !== "string")
    ) {
      res.status(400).json({
        success: false,
        message: "اطلاعات مهارت معتبر نیست",
      });
      return;
    }

    const skill = await prisma.skill.create({
      data: {
        name: name.trim(),
        category: category.trim(),
        level: level ?? 0,
        icon: icon?.trim() || null,
        descriptionFa: descriptionFa?.trim() || null,
        descriptionEn: descriptionEn?.trim() || null,
        sortOrder: sortOrder ?? 0,
      },
    });

    res.status(201).json({
      success: true,
      message: "مهارت با موفقیت اضافه شد",
      data: skill,
    });
  } catch {
    console.error("Failed to create skill.");
    res.status(500).json({
      success: false,
      message: "خطا در افزودن مهارت",
    });
  }
}

// ویرایش مهارت
export async function updateSkill(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "شناسه مهارت معتبر نیست",
      });
      return;
    }

    const existingSkill = await prisma.skill.findUnique({
      where: { id },
    });

    if (!existingSkill) {
      res.status(404).json({
        success: false,
        message: "مهارت پیدا نشد",
      });
      return;
    }

    const body = req.body ?? {};

    if (
      typeof body !== "object" ||
      Array.isArray(body) ||
      body === null
    ) {
      res.status(400).json({
        success: false,
        message: "اطلاعات مهارت معتبر نیست",
      });
      return;
    }

    if (hasUnknownFields(body)) {
      res.status(400).json({
        success: false,
        message: "فیلد غیرمجاز در درخواست وجود دارد",
      });
      return;
    }

    if (
      (body.name !== undefined &&
        (typeof body.name !== "string" || !body.name.trim())) ||
      (body.category !== undefined &&
        (typeof body.category !== "string" || !body.category.trim()))
    ) {
      res.status(400).json({
        success: false,
        message: "نام و دسته‌بندی نمی‌توانند خالی باشند",
      });
      return;
    }

    if (
      (body.level !== undefined &&
        (!Number.isInteger(body.level) ||
          body.level < 0 ||
          body.level > 100)) ||
      (body.sortOrder !== undefined &&
        (!Number.isInteger(body.sortOrder) || body.sortOrder < 0)) ||
      (body.icon !== undefined &&
        body.icon !== null &&
        typeof body.icon !== "string") ||
      (body.descriptionFa !== undefined &&
        body.descriptionFa !== null &&
        typeof body.descriptionFa !== "string") ||
      (body.descriptionEn !== undefined &&
        body.descriptionEn !== null &&
        typeof body.descriptionEn !== "string")
    ) {
      res.status(400).json({
        success: false,
        message: "اطلاعات مهارت معتبر نیست",
      });
      return;
    }

    const textFields = [
      "name",
      "category",
      "icon",
      "descriptionFa",
      "descriptionEn",
    ] as const;

    for (const field of textFields) {
      if (hasInvalidTextLength(body[field])) {
        res.status(400).json({
          success: false,
          message: `طول یا نوع فیلد ${field} معتبر نیست`,
        });
        return;
      }
    }

    const data = {
      ...(typeof body.name === "string"
        ? { name: body.name.trim() }
        : {}),
      ...(typeof body.category === "string"
        ? { category: body.category.trim() }
        : {}),
      ...(body.level !== undefined
        ? { level: body.level as number }
        : {}),
      ...(typeof body.icon === "string" || body.icon === null
        ? { icon: body.icon?.trim() || null }
        : {}),
      ...(typeof body.descriptionFa === "string" ||
      body.descriptionFa === null
        ? { descriptionFa: body.descriptionFa?.trim() || null }
        : {}),
      ...(typeof body.descriptionEn === "string" ||
      body.descriptionEn === null
        ? { descriptionEn: body.descriptionEn?.trim() || null }
        : {}),
      ...(body.sortOrder !== undefined
        ? { sortOrder: body.sortOrder as number }
        : {}),
    };

    if (Object.keys(data).length === 0) {
      res.status(400).json({
        success: false,
        message: "اطلاعات معتبری برای ویرایش ارسال نشده است",
      });
      return;
    }

    const skill = await prisma.skill.update({
      where: { id },
      data,
    });

    res.json({
      success: true,
      message: "مهارت با موفقیت ویرایش شد",
      data: skill,
    });
  } catch {
    console.error("Failed to update skill.");
    res.status(500).json({
      success: false,
      message: "خطا در ویرایش مهارت",
    });
  }
}

// حذف مهارت
export async function deleteSkill(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "شناسه مهارت معتبر نیست",
      });
      return;
    }

    const existingSkill = await prisma.skill.findUnique({
      where: { id },
    });

    if (!existingSkill) {
      res.status(404).json({
        success: false,
        message: "مهارت پیدا نشد",
      });
      return;
    }

    await prisma.skill.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: "مهارت با موفقیت حذف شد",
    });
  } catch {
    console.error("Failed to delete skill.");
    res.status(500).json({
      success: false,
      message: "خطا در حذف مهارت",
    });
  }
}
