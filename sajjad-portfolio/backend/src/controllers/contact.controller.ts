
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const allowedContactFields = new Set([
  "name",
  "email",
  "subject",
  "message",
]);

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
    (field) => !allowedContactFields.has(field)
  );
}

// دریافت تمام پیام‌ها (فقط مدیر)
export async function getContactMessages(
  _req: Request,
  res: Response
) {
  try {
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
    });

    res.json({
      success: true,
      data: messages,
    });
  } catch {
    console.error("Failed to retrieve contact messages.");

    res.status(500).json({
      success: false,
      message: "خطا در دریافت پیام‌ها",
    });
  }
}

// دریافت جزئیات یک پیام
export async function getContactMessageById(
  req: Request,
  res: Response
) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "شناسه پیام معتبر نیست",
      });
      return;
    }

    const message = await prisma.contactMessage.findUnique({
      where: { id },
    });

    if (!message) {
      res.status(404).json({
        success: false,
        message: "پیام پیدا نشد",
      });
      return;
    }

    res.json({
      success: true,
      data: message,
    });
  } catch {
    console.error("Failed to retrieve contact message.");

    res.status(500).json({
      success: false,
      message: "خطا در دریافت پیام",
    });
  }
}

// ارسال پیام از فرم تماس (عمومی)
export async function createContactMessage(
  req: Request,
  res: Response
) {
  try {
    if (!isValidBody(req.body)) {
      res.status(400).json({
        success: false,
        message: "ساختار اطلاعات پیام معتبر نیست",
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

    const { name, email, subject, message } = body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "نام، ایمیل و متن پیام الزامی هستند",
      });
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      !emailPattern.test(email.trim()) ||
      name.trim().length > 100 ||
      email.trim().length > 254 ||
      message.trim().length > 5000 ||
      (
        subject !== undefined &&
        subject !== null &&
        (
          typeof subject !== "string" ||
          subject.trim().length > 200
        )
      )
    ) {
      res.status(400).json({
        success: false,
        message: "اطلاعات واردشده معتبر نیست",
      });
      return;
    }

    const newMessage = await prisma.contactMessage.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        subject:
          typeof subject === "string"
            ? subject.trim() || null
            : null,
        message: message.trim(),
      },
    });

    res.status(201).json({
      success: true,
      message: "پیام شما با موفقیت ارسال شد",
      data: {
        id: newMessage.id,
        createdAt: newMessage.createdAt,
      },
    });
  } catch {
    console.error("Failed to create contact message.");

    res.status(500).json({
      success: false,
      message: "خطا در ارسال پیام",
    });
  }
}

// علامت‌گذاری پیام به‌عنوان خوانده‌شده
export async function markContactMessageAsRead(
  req: Request,
  res: Response
) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "شناسه پیام معتبر نیست",
      });
      return;
    }

    const existingMessage = await prisma.contactMessage.findUnique({
      where: { id },
    });

    if (!existingMessage) {
      res.status(404).json({
        success: false,
        message: "پیام پیدا نشد",
      });
      return;
    }

    const updatedMessage = await prisma.contactMessage.update({
      where: { id },
      data: { isRead: true },
    });

    res.json({
      success: true,
      message: "پیام به‌عنوان خوانده‌شده علامت‌گذاری شد",
      data: updatedMessage,
    });
  } catch {
    console.error("Failed to mark contact message as read.");

    res.status(500).json({
      success: false,
      message: "خطا در به‌روزرسانی پیام",
    });
  }
}

// حذف پیام
export async function deleteContactMessage(
  req: Request,
  res: Response
) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "شناسه پیام معتبر نیست",
      });
      return;
    }

    const existingMessage = await prisma.contactMessage.findUnique({
      where: { id },
    });

    if (!existingMessage) {
      res.status(404).json({
        success: false,
        message: "پیام پیدا نشد",
      });
      return;
    }

    await prisma.contactMessage.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: "پیام با موفقیت حذف شد",
    });
  } catch {
    console.error("Failed to delete contact message.");

    res.status(500).json({
      success: false,
      message: "خطا در حذف پیام",
    });
  }
}
