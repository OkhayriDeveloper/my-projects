
import type { Request, Response } from "express";
import { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";

const allowedFields = new Set([
  "titleFa",
  "titleEn",
  "slug",
  "excerptFa",
  "excerptEn",
  "contentFa",
  "contentEn",
  "coverImage",
  "isPublished",
]);

const fieldLimits: Record<string, number> = {
  titleFa: 200,
  titleEn: 200,
  slug: 100,
  excerptFa: 2000,
  excerptEn: 2000,
  contentFa: 50000,
  contentEn: 50000,
  coverImage: 2000,
};

const requiredFields = [
  "titleFa",
  "titleEn",
  "slug",
  "excerptFa",
  "excerptEn",
  "contentFa",
  "contentEn",
] as const;

function isValidBody(body: unknown): body is Record<string, unknown> {
  return (
    typeof body === "object" &&
    body !== null &&
    !Array.isArray(body)
  );
}

function hasUnknownFields(body: Record<string, unknown>): boolean {
  return Object.keys(body).some(
    (field) => !allowedFields.has(field)
  );
}

function isValidSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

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

function isValidImageUrl(value: string): boolean {
  if (value.startsWith("/uploads/")) {
    const filePath = value.slice("/uploads/".length);

    return (
      /^[a-zA-Z0-9._/-]+$/.test(filePath) &&
      filePath.split("/").every(
        (part) => part !== "." && part !== ".." && part.length > 0
      )
    );
  }

  return isValidHttpsUrl(value);
}

function isDuplicateSlugError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

function validateTextFields(
  body: Record<string, unknown>,
  isCreate: boolean
): string | null {
  for (const field of requiredFields) {
    const value = body[field];

    if (isCreate || value !== undefined) {
      if (typeof value !== "string" || !value.trim()) {
        return `فیلد ${field} الزامی است`;
      }
    }
  }

  for (const [field, maxLength] of Object.entries(fieldLimits)) {
    const value = body[field];

    if (value === undefined || value === null) {
      continue;
    }

    if (
      typeof value !== "string" ||
      value.length > maxLength
    ) {
      return `طول یا نوع فیلد ${field} معتبر نیست`;
    }
  }

  if (typeof body.slug === "string" && !isValidSlug(body.slug.trim())) {
    return "آدرس مقاله باید فقط شامل حروف انگلیسی کوچک، عدد و خط تیره باشد";
  }

  return null;
}

function validateImage(body: Record<string, unknown>): string | null {
  const value = body.coverImage;

  if (value === undefined || value === null) {
    return null;
  }

  if (typeof value !== "string") {
    return "نوع آدرس تصویر مقاله معتبر نیست";
  }

  const normalized = value.trim();

  if (normalized && !isValidImageUrl(normalized)) {
    return "آدرس تصویر مقاله معتبر نیست";
  }

  return null;
}

// دریافت مقالات منتشرشده
export async function getBlogPosts(_req: Request, res: Response) {
  try {
    const posts = await prisma.blogPost.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: "desc" },
    });

    res.json({
      success: true,
      data: posts,
    });
  } catch {
    console.error("Failed to retrieve published blog posts.");

    res.status(500).json({
      success: false,
      message: "خطا در دریافت مقالات",
    });
  }
}

// دریافت تمام مقالات برای پنل مدیریت
export async function getAllAdminBlogPosts(
  _req: Request,
  res: Response
) {
  try {
    const posts = await prisma.blogPost.findMany({
      orderBy: { updatedAt: "desc" },
    });

    res.json({
      success: true,
      data: posts,
    });
  } catch {
    console.error("Failed to retrieve admin blog posts.");

    res.status(500).json({
      success: false,
      message: "خطا در دریافت مقالات مدیریت",
    });
  }
}

// دریافت یک مقاله منتشرشده با شناسه
export async function getBlogPostById(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "شناسه مقاله معتبر نیست",
      });
      return;
    }

    const post = await prisma.blogPost.findFirst({
      where: { id, isPublished: true },
    });

    if (!post) {
      res.status(404).json({
        success: false,
        message: "مقاله پیدا نشد",
      });
      return;
    }

    res.json({
      success: true,
      data: post,
    });
  } catch {
    console.error("Failed to retrieve blog post.");

    res.status(500).json({
      success: false,
      message: "خطا در دریافت مقاله",
    });
  }
}

// افزودن مقاله
export async function createBlogPost(req: Request, res: Response) {
  try {
    if (!isValidBody(req.body)) {
      res.status(400).json({
        success: false,
        message: "ساختار اطلاعات مقاله معتبر نیست",
      });
      return;
    }

    const body = req.body;

    if (hasUnknownFields(body)) {
      res.status(400).json({
        success: false,
        message: "درخواست شامل فیلد غیرمجاز است",
      });
      return;
    }

    const textError = validateTextFields(body, true);
    if (textError) {
      res.status(400).json({
        success: false,
        message: textError,
      });
      return;
    }

    if (
      body.isPublished !== undefined &&
      typeof body.isPublished !== "boolean"
    ) {
      res.status(400).json({
        success: false,
        message: "وضعیت انتشار مقاله معتبر نیست",
      });
      return;
    }

    const imageError = validateImage(body);
    if (imageError) {
      res.status(400).json({
        success: false,
        message: imageError,
      });
      return;
    }

    const published = body.isPublished ?? false;
    const coverImage =
      typeof body.coverImage === "string"
        ? body.coverImage.trim() || null
        : null;

    const post = await prisma.blogPost.create({
      data: {
        titleFa: (body.titleFa as string).trim(),
        titleEn: (body.titleEn as string).trim(),
        slug: (body.slug as string).trim(),
        excerptFa: (body.excerptFa as string).trim(),
        excerptEn: (body.excerptEn as string).trim(),
        contentFa: (body.contentFa as string).trim(),
        contentEn: (body.contentEn as string).trim(),
        coverImage,
        isPublished: published,
        publishedAt: published ? new Date() : null,
      },
    });

    res.status(201).json({
      success: true,
      message: "مقاله با موفقیت اضافه شد",
      data: post,
    });
  } catch (error) {
    if (isDuplicateSlugError(error)) {
      res.status(409).json({
        success: false,
        message: "این آدرس مقاله قبلاً استفاده شده است",
      });
      return;
    }

    console.error("Failed to create blog post.");

    res.status(500).json({
      success: false,
      message: "خطا در افزودن مقاله",
    });
  }
}

// ویرایش مقاله
export async function updateBlogPost(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "شناسه مقاله معتبر نیست",
      });
      return;
    }

    const existingPost = await prisma.blogPost.findUnique({
      where: { id },
    });

    if (!existingPost) {
      res.status(404).json({
        success: false,
        message: "مقاله پیدا نشد",
      });
      return;
    }

    if (!isValidBody(req.body)) {
      res.status(400).json({
        success: false,
        message: "ساختار اطلاعات مقاله معتبر نیست",
      });
      return;
    }

    const body = req.body;

    if (hasUnknownFields(body)) {
      res.status(400).json({
        success: false,
        message: "درخواست شامل فیلد غیرمجاز است",
      });
      return;
    }

    if (Object.keys(body).length === 0) {
      res.status(400).json({
        success: false,
        message: "اطلاعاتی برای ویرایش ارسال نشده است",
      });
      return;
    }

    const textError = validateTextFields(body, false);
    if (textError) {
      res.status(400).json({
        success: false,
        message: textError,
      });
      return;
    }

    if (
      body.isPublished !== undefined &&
      typeof body.isPublished !== "boolean"
    ) {
      res.status(400).json({
        success: false,
        message: "وضعیت انتشار مقاله معتبر نیست",
      });
      return;
    }

    const imageError = validateImage(body);
    if (imageError) {
      res.status(400).json({
        success: false,
        message: imageError,
      });
      return;
    }

    const data = {
      ...(typeof body.titleFa === "string"
        ? { titleFa: body.titleFa.trim() }
        : {}),
      ...(typeof body.titleEn === "string"
        ? { titleEn: body.titleEn.trim() }
        : {}),
      ...(typeof body.slug === "string"
        ? { slug: body.slug.trim() }
        : {}),
      ...(typeof body.excerptFa === "string"
        ? { excerptFa: body.excerptFa.trim() }
        : {}),
      ...(typeof body.excerptEn === "string"
        ? { excerptEn: body.excerptEn.trim() }
        : {}),
      ...(typeof body.contentFa === "string"
        ? { contentFa: body.contentFa.trim() }
        : {}),
      ...(typeof body.contentEn === "string"
        ? { contentEn: body.contentEn.trim() }
        : {}),
      ...(body.coverImage !== undefined
        ? {
            coverImage:
              typeof body.coverImage === "string"
                ? body.coverImage.trim() || null
                : null,
          }
        : {}),
      ...(typeof body.isPublished === "boolean"
        ? {
            isPublished: body.isPublished,
            publishedAt: body.isPublished
              ? existingPost.publishedAt ?? new Date()
              : null,
          }
        : {}),
    };

    const post = await prisma.blogPost.update({
      where: { id },
      data,
    });

    res.json({
      success: true,
      message: "مقاله با موفقیت ویرایش شد",
      data: post,
    });
  } catch (error) {
    if (isDuplicateSlugError(error)) {
      res.status(409).json({
        success: false,
        message: "این آدرس مقاله قبلاً استفاده شده است",
      });
      return;
    }

    console.error("Failed to update blog post.");

    res.status(500).json({
      success: false,
      message: "خطا در ویرایش مقاله",
    });
  }
}

// حذف مقاله
export async function deleteBlogPost(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "شناسه مقاله معتبر نیست",
      });
      return;
    }

    const existingPost = await prisma.blogPost.findUnique({
      where: { id },
    });

    if (!existingPost) {
      res.status(404).json({
        success: false,
        message: "مقاله پیدا نشد",
      });
      return;
    }

    await prisma.blogPost.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: "مقاله با موفقیت حذف شد",
    });
  } catch {
    console.error("Failed to delete blog post.");

    res.status(500).json({
      success: false,
      message: "خطا در حذف مقاله",
    });
  }
}
