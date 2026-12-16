
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const allowedFields = new Set([
  "nameFa",
  "nameEn",
  "titleFa",
  "titleEn",
  "bioFa",
  "bioEn",
  "email",
  "phone",
  "location",
  "github",
  "linkedin",
  "instagram",
  "aboutLabelFa",
  "aboutLabelEn",
  "aboutItem1Fa",
  "aboutItem1En",
  "aboutItem2Fa",
  "aboutItem2En",
  "aboutItem3Fa",
  "aboutItem3En",
  "aboutTaglineFa",
  "aboutTaglineEn",
  "aboutButtonFa",
  "aboutButtonEn",
  "moreAboutTitleFa",
  "moreAboutTitleEn",
  "moreAboutIntroFa",
  "moreAboutIntroEn",
  "moreAboutContentFa",
  "moreAboutContentEn",
]);

const requiredFields = [
  "nameFa",
  "nameEn",
  "titleFa",
  "titleEn",
  "bioFa",
  "bioEn",
] as const;

const nullableFields = new Set([
  "email",
  "phone",
  "location",
  "github",
  "linkedin",
  "instagram",
]);

const urlFields = [
  "github",
  "linkedin",
  "instagram",
] as const;

function isValidBody(
  body: unknown
): body is Record<string, unknown> {
  return (
    typeof body === "object" &&
    body !== null &&
    !Array.isArray(body)
  );
}

function hasUnknownFields(
  body: Record<string, unknown>
): boolean {
  return Object.keys(body).some(
    (field) => !allowedFields.has(field)
  );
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

// دریافت اطلاعات پروفایل سایت
export async function getSiteProfile(
  _req: Request,
  res: Response
) {
  try {
    const profile = await prisma.siteProfile.findUnique({
      where: { id: 1 },
    });

    if (!profile) {
      res.status(404).json({
        success: false,
        message: "اطلاعات پروفایل هنوز ثبت نشده است",
      });
      return;
    }

    res.json({
      success: true,
      data: profile,
    });
  } catch {
    console.error("Failed to retrieve site profile.");

    res.status(500).json({
      success: false,
      message: "خطا در دریافت اطلاعات پروفایل",
    });
  }
}

// ایجاد یا ویرایش اطلاعات پروفایل
export async function updateSiteProfile(
  req: Request,
  res: Response
) {
  try {
    if (!isValidBody(req.body)) {
      res.status(400).json({
        success: false,
        message: "ساختار اطلاعات پروفایل معتبر نیست",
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
        message: "اطلاعاتی برای ذخیره ارسال نشده است",
      });
      return;
    }

    // بررسی نوع و اعتبار فیلدهای اصلی
    for (const field of requiredFields) {
      const value = body[field];

      if (
        value !== undefined &&
        (typeof value !== "string" || !value.trim())
      ) {
        res.status(400).json({
          success: false,
          message: `مقدار فیلد ${field} معتبر نیست`,
        });
        return;
      }
    }

    // بررسی فیلدهای اختیاری
    for (const field of allowedFields) {
      const value = body[field];

      if (value === undefined) {
        continue;
      }

      if (
        nullableFields.has(field) &&
        value === null
      ) {
        continue;
      }

      if (typeof value !== "string") {
        res.status(400).json({
          success: false,
          message: `مقدار فیلد ${field} معتبر نیست`,
        });
        return;
      }

      if (value.length > 10000) {
        res.status(400).json({
          success: false,
          message: `طول فیلد ${field} نباید بیشتر از ۱۰۰۰۰ کاراکتر باشد`,
        });
        return;
      }
    }

    // اعتبارسنجی ایمیل
    if (typeof body.email === "string" && body.email.trim()) {
      const email = body.email.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (
        email.length > 254 ||
        !emailRegex.test(email)
      ) {
        res.status(400).json({
          success: false,
          message: "آدرس ایمیل معتبر نیست",
        });
        return;
      }
    }

    // اعتبارسنجی لینک شبکه‌های اجتماعی
    for (const field of urlFields) {
      const value = body[field];

      if (
        typeof value === "string" &&
        value.trim() !== "" &&
        !isValidHttpsUrl(value.trim())
      ) {
        res.status(400).json({
          success: false,
          message: `لینک ${field} باید یک آدرس HTTPS معتبر باشد`,
        });
        return;
      }
    }

    const existingProfile = await prisma.siteProfile.findUnique({
      where: { id: 1 },
    });

    // هنگام ایجاد پروفایل، تمام فیلدهای اصلی الزامی هستند
    if (!existingProfile) {
      for (const field of requiredFields) {
        const value = body[field];

        if (
          typeof value !== "string" ||
          !value.trim()
        ) {
          res.status(400).json({
            success: false,
            message:
              "برای ایجاد پروفایل، تمام فیلدهای اصلی الزامی هستند",
          });
          return;
        }
      }
    }

    const data: Record<string, string | null> = {};

    for (const field of allowedFields) {
      const value = body[field];

      if (value === undefined) {
        continue;
      }

      if (value === null && nullableFields.has(field)) {
        data[field] = null;
        continue;
      }

      if (typeof value === "string") {
        data[field] = value.trim() || (
          nullableFields.has(field) ? null : ""
        );
      }
    }

    const profile = await prisma.siteProfile.upsert({
      where: { id: 1 },
      update: data,
      create: {
        id: 1,
        nameFa: body.nameFa as string,
        nameEn: body.nameEn as string,
        titleFa: body.titleFa as string,
        titleEn: body.titleEn as string,
        bioFa: body.bioFa as string,
        bioEn: body.bioEn as string,

        email:
          typeof body.email === "string"
            ? body.email.trim() || null
            : null,

        phone:
          typeof body.phone === "string"
            ? body.phone.trim() || null
            : null,

        location:
          typeof body.location === "string"
            ? body.location.trim() || null
            : null,

        github:
          typeof body.github === "string"
            ? body.github.trim() || null
            : null,

        linkedin:
          typeof body.linkedin === "string"
            ? body.linkedin.trim() || null
            : null,

        instagram:
          typeof body.instagram === "string"
            ? body.instagram.trim() || null
            : null,

        aboutLabelFa:
          typeof body.aboutLabelFa === "string"
            ? body.aboutLabelFa.trim()
            : undefined,

        aboutLabelEn:
          typeof body.aboutLabelEn === "string"
            ? body.aboutLabelEn.trim()
            : undefined,

        aboutItem1Fa:
          typeof body.aboutItem1Fa === "string"
            ? body.aboutItem1Fa.trim()
            : undefined,

        aboutItem1En:
          typeof body.aboutItem1En === "string"
            ? body.aboutItem1En.trim()
            : undefined,

        aboutItem2Fa:
          typeof body.aboutItem2Fa === "string"
            ? body.aboutItem2Fa.trim()
            : undefined,

        aboutItem2En:
          typeof body.aboutItem2En === "string"
            ? body.aboutItem2En.trim()
            : undefined,

        aboutItem3Fa:
          typeof body.aboutItem3Fa === "string"
            ? body.aboutItem3Fa.trim()
            : undefined,

        aboutItem3En:
          typeof body.aboutItem3En === "string"
            ? body.aboutItem3En.trim()
            : undefined,

        aboutTaglineFa:
          typeof body.aboutTaglineFa === "string"
            ? body.aboutTaglineFa.trim()
            : undefined,

        aboutTaglineEn:
          typeof body.aboutTaglineEn === "string"
            ? body.aboutTaglineEn.trim()
            : undefined,

        aboutButtonFa:
          typeof body.aboutButtonFa === "string"
            ? body.aboutButtonFa.trim()
            : undefined,

        aboutButtonEn:
          typeof body.aboutButtonEn === "string"
            ? body.aboutButtonEn.trim()
            : undefined,

        moreAboutTitleFa:
          typeof body.moreAboutTitleFa === "string"
            ? body.moreAboutTitleFa.trim()
            : "درباره من",

        moreAboutTitleEn:
          typeof body.moreAboutTitleEn === "string"
            ? body.moreAboutTitleEn.trim()
            : "About Me",

        moreAboutIntroFa:
          typeof body.moreAboutIntroFa === "string"
            ? body.moreAboutIntroFa.trim()
            : "",

        moreAboutIntroEn:
          typeof body.moreAboutIntroEn === "string"
            ? body.moreAboutIntroEn.trim()
            : "",

        moreAboutContentFa:
          typeof body.moreAboutContentFa === "string"
            ? body.moreAboutContentFa.trim()
            : "",

        moreAboutContentEn:
          typeof body.moreAboutContentEn === "string"
            ? body.moreAboutContentEn.trim()
            : "",
      },
    });

    res.json({
      success: true,
      message: "اطلاعات پروفایل با موفقیت ذخیره شد",
      data: profile,
    });
  } catch {
    console.error("Failed to update site profile.");

    res.status(500).json({
      success: false,
      message: "خطا در ذخیره اطلاعات پروفایل",
    });
  }
}
