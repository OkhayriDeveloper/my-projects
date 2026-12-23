import type { Request, Response } from "express";
import { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";

// اعتبارسنجی لینک HTTPS
function isValidHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

// اعتبارسنجی آدرس تصویر
function isValidImageUrl(value: string): boolean {
  if (
    value.startsWith("/uploads/") ||
    value.startsWith("/images/")
  ) {
    const filePath = value.slice(1);

    return /^[a-zA-Z0-9._/-]+$/.test(filePath) &&
      filePath.split("/").every(
        (part) =>
          part !== "." &&
          part !== ".." &&
          part.length > 0
      );
  }

  return isValidHttpsUrl(value);
}
// اعتبارسنجی اسلاگ
function isValidSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

// تشخیص خطای تکراری بودن مقدار یکتا در Prisma
function isUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

// دریافت پروژه‌های منتشرشده
export async function getProjects(_req: Request, res: Response) {
  try {
    const projects = await prisma.project.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
    });

    res.json({
      success: true,
      data: projects,
    });
    } catch (error) {
    console.dir(error, { depth: null });

    res.status(500).json({
      success: false,
      message: "خطا در دریافت پروژه‌ها",
    });
  }
}

// دریافت یک پروژه منتشرشده
// دریافت یک پروژه منتشرشده با شناسه یا اسلاگ
export async function getProjectById(req: Request, res: Response) {
  try {
    const identifier = Array.isArray(req.params.id)
  ? req.params.id[0]
  : req.params.id;

if (typeof identifier !== "string" || !identifier.trim()) {
  res.status(400).json({
    success: false,
    message: "شناسه یا اسلاگ پروژه معتبر نیست",
  });
  return;
}

    const isNumericId = /^\d+$/.test(identifier);

    const project = await prisma.project.findFirst({
      where: {
        ...(isNumericId
          ? { id: Number(identifier) }
          : { slug: identifier }),
        isPublished: true,
      },
    });

    if (!project) {
      res.status(404).json({
        success: false,
        message: "پروژه پیدا نشد",
      });
      return;
    }

    res.json({
      success: true,
      data: project,
    });
  } catch {
    console.error("Failed to retrieve project.");

    res.status(500).json({
      success: false,
      message: "خطا در دریافت پروژه",
    });
  }
}

// اعتبارسنجی اطلاعات مشترک پروژه
function validateProjectBody(body: Record<string, unknown>): string | null {
  const requiredFields = [
    "titleFa",
    "titleEn",
    "slug",
    "category",
    "descriptionFa",
    "descriptionEn",
  ] as const;

  const maxLengths: Record<string, number> = {
    titleFa: 100,
    titleEn: 100,
    slug: 100,
    category: 50,
    descriptionFa: 5000,
    descriptionEn: 5000,
    technologies: 10000,
    featuresFa: 10000,
    featuresEn: 10000,
  };

  for (const field of requiredFields) {
    const value = body[field];

    if (value !== undefined) {
      if (typeof value !== "string" || !value.trim()) {
        return `مقدار فیلد ${field} معتبر نیست`;
      }
    }
  }

  for (const [field, maxLength] of Object.entries(maxLengths)) {
    const value = body[field];

    if (value !== undefined && value !== null) {
      if (
        typeof value !== "string" ||
        value.trim().length > maxLength
      ) {
        return `طول یا نوع فیلد ${field} معتبر نیست`;
      }
    }
  }

  if (body.slug !== undefined) {
    if (
      typeof body.slug !== "string" ||
      !isValidSlug(body.slug.trim())
    ) {
      return "اسلاگ باید شامل حروف انگلیسی کوچک، عدد و خط تیره باشد";
    }
  }

  for (const field of ["imageUrl", "demoUrl", "githubUrl"] as const) {
    const value = body[field];

    if (
      value !== undefined &&
      value !== null &&
      typeof value !== "string"
    ) {
      return `مقدار فیلد ${field} معتبر نیست`;
    }

    if (typeof value === "string" && value.trim() !== "") {
      const normalized = value.trim();

      if (
        (field === "imageUrl" &&
          (normalized.length > 2000 ||
            !isValidImageUrl(normalized))) ||
        (field !== "imageUrl" &&
          (normalized.length > 2000 ||
            !isValidHttpsUrl(normalized)))
      ) {
        return field === "imageUrl"
          ? "آدرس تصویر معتبر نیست"
          : `لینک ${field} باید یک آدرس HTTPS معتبر باشد`;
      }
    }
  }

  for (const field of ["featured", "isPublished"] as const) {
    if (
      body[field] !== undefined &&
      typeof body[field] !== "boolean"
    ) {
      return `مقدار فیلد ${field} معتبر نیست`;
    }
  }

  if (
    body.sortOrder !== undefined &&
    (!Number.isInteger(body.sortOrder) ||
      (body.sortOrder as number) < 0)
  ) {
    return "ترتیب نمایش معتبر نیست";
  }

  return null;
}

// افزودن پروژه جدید
export async function createProject(req: Request, res: Response) {
  try {
    const body = req.body ?? {};

    const validationError = validateProjectBody(body);

    if (validationError) {
      res.status(400).json({
        success: false,
        message: validationError,
      });
      return;
    }

    const requiredFields = [
      "titleFa",
      "titleEn",
      "slug",
      "category",
      "descriptionFa",
      "descriptionEn",
    ];

    for (const field of requiredFields) {
      if (
        typeof body[field] !== "string" ||
        !body[field].trim()
      ) {
        res.status(400).json({
          success: false,
          message: "لطفاً تمام فیلدهای ضروری پروژه را وارد کنید",
        });
        return;
      }
    }

    const project = await prisma.project.create({
      data: {
        titleFa: (body.titleFa as string).trim(),
        titleEn: (body.titleEn as string).trim(),
        slug: (body.slug as string).trim(),
        category: (body.category as string).trim(),
        descriptionFa: (body.descriptionFa as string).trim(),
        descriptionEn: (body.descriptionEn as string).trim(),
        technologies:
          typeof body.technologies === "string"
            ? body.technologies.trim()
            : "",
        featuresFa:
          typeof body.featuresFa === "string"
            ? body.featuresFa.trim() || null
            : null,
        featuresEn:
          typeof body.featuresEn === "string"
            ? body.featuresEn.trim() || null
            : null,
        imageUrl:
          typeof body.imageUrl === "string"
            ? body.imageUrl.trim() || null
            : null,
        demoUrl:
          typeof body.demoUrl === "string"
            ? body.demoUrl.trim() || null
            : null,
        githubUrl:
          typeof body.githubUrl === "string"
            ? body.githubUrl.trim() || null
            : null,
        featured:
          typeof body.featured === "boolean"
            ? body.featured
            : false,
        isPublished:
          typeof body.isPublished === "boolean"
            ? body.isPublished
            : true,
        sortOrder:
          typeof body.sortOrder === "number"
            ? body.sortOrder
            : 0,
      },
    });

    res.status(201).json({
      success: true,
      message: "پروژه با موفقیت اضافه شد",
      data: project,
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      res.status(409).json({
        success: false,
        message: "این اسلاگ قبلاً برای پروژه دیگری ثبت شده است",
      });
      return;
    }

    console.error("Failed to create project.");

    res.status(500).json({
      success: false,
      message: "خطا در افزودن پروژه",
    });
  }
}

// ویرایش پروژه
export async function updateProject(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "شناسه پروژه معتبر نیست",
      });
      return;
    }

    const body = req.body ?? {};

    const existingProject = await prisma.project.findUnique({
      where: { id },
    });

    if (!existingProject) {
      res.status(404).json({
        success: false,
        message: "پروژه پیدا نشد",
      });
      return;
    }

    const validationError = validateProjectBody(body);

    if (validationError) {
      res.status(400).json({
        success: false,
        message: validationError,
      });
      return;
    }

    const data: Prisma.ProjectUpdateInput = {
      ...(body.titleFa !== undefined
        ? { titleFa: (body.titleFa as string).trim() }
        : {}),
      ...(body.titleEn !== undefined
        ? { titleEn: (body.titleEn as string).trim() }
        : {}),
      ...(body.slug !== undefined
        ? { slug: (body.slug as string).trim() }
        : {}),
      ...(body.category !== undefined
        ? { category: (body.category as string).trim() }
        : {}),
      ...(body.descriptionFa !== undefined
        ? { descriptionFa: (body.descriptionFa as string).trim() }
        : {}),
      ...(body.descriptionEn !== undefined
        ? { descriptionEn: (body.descriptionEn as string).trim() }
        : {}),
      ...(body.technologies !== undefined
        ? { technologies: (body.technologies as string).trim() }
        : {}),
      ...(body.featuresFa !== undefined
        ? {
            featuresFa:
              typeof body.featuresFa === "string"
                ? body.featuresFa.trim() || null
                : null,
          }
        : {}),
      ...(body.featuresEn !== undefined
        ? {
            featuresEn:
              typeof body.featuresEn === "string"
                ? body.featuresEn.trim() || null
                : null,
          }
        : {}),
      ...(body.imageUrl !== undefined
        ? {
            imageUrl:
              typeof body.imageUrl === "string"
                ? body.imageUrl.trim() || null
                : null,
          }
        : {}),
      ...(body.demoUrl !== undefined
        ? {
            demoUrl:
              typeof body.demoUrl === "string"
                ? body.demoUrl.trim() || null
                : null,
          }
        : {}),
      ...(body.githubUrl !== undefined
        ? {
            githubUrl:
              typeof body.githubUrl === "string"
                ? body.githubUrl.trim() || null
                : null,
          }
        : {}),
      ...(body.featured !== undefined
        ? { featured: body.featured as boolean }
        : {}),
      ...(body.isPublished !== undefined
        ? { isPublished: body.isPublished as boolean }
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

    const project = await prisma.project.update({
      where: { id },
      data,
    });

    res.json({
      success: true,
      message: "پروژه با موفقیت ویرایش شد",
      data: project,
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      res.status(409).json({
        success: false,
        message: "این اسلاگ قبلاً برای پروژه دیگری ثبت شده است",
      });
      return;
    }

    console.error("Failed to update project.");

    res.status(500).json({
      success: false,
      message: "خطا در ویرایش پروژه",
    });
  }
}

// حذف پروژه
export async function deleteProject(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "شناسه پروژه معتبر نیست",
      });
      return;
    }

    const existingProject = await prisma.project.findUnique({
      where: { id },
    });

    if (!existingProject) {
      res.status(404).json({
        success: false,
        message: "پروژه پیدا نشد",
      });
      return;
    }

    await prisma.project.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: "پروژه با موفقیت حذف شد",
    });
  } catch {
    console.error("Failed to delete project.");

    res.status(500).json({
      success: false,
      message: "خطا در حذف پروژه",
    });
  }
}

// دریافت تمام پروژه‌ها در پنل مدیریت
export async function getAllAdminProjects(
  _req: Request,
  res: Response
) {
  try {
    const projects = await prisma.project.findMany({
      orderBy: {
        sortOrder: "asc",
      },
    });

    res.json({
      success: true,
      data: projects,
    });
  } catch {
    console.error("Failed to retrieve admin projects.");

    res.status(500).json({
      success: false,
      message: "دریافت پروژه‌ها با خطا مواجه شد",
    });
  }
}
