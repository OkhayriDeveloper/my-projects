
import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { prisma } from "../lib/prisma.js";

export async function getAdminProfile(
  req: AuthRequest,
  res: Response
) {
  try {
    const admin = await prisma.adminUser.findUnique({
      where: { id: req.adminId },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    if (!admin) {
      res.status(401).json({
        success: false,
        message: "حساب مدیر پیدا نشد",
      });
      return;
    }

    res.json({
      success: true,
      data: admin,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "خطا در دریافت اطلاعات مدیر",
    });
  }
}

// دریافت آمار داشبورد مدیریت
export async function getDashboardStats(
  _req: AuthRequest,
  res: Response
) {
  try {
    const [
      totalProjects,
      publishedProjects,
      totalSkills,
      totalArticles,
      publishedArticles,
      totalMessages,
      unreadMessages,
    ] = await Promise.all([
      prisma.project.count(),
      prisma.project.count({
        where: { isPublished: true },
      }),
      prisma.skill.count(),
      prisma.blogPost.count(),
      prisma.blogPost.count({
        where: { isPublished: true },
      }),
      prisma.contactMessage.count(),
      prisma.contactMessage.count({
        where: { isRead: false },
      }),
    ]);

    res.json({
      success: true,
      data: {
        projects: {
          total: totalProjects,
          published: publishedProjects,
        },
        skills: {
          total: totalSkills,
        },
        articles: {
          total: totalArticles,
          published: publishedArticles,
        },
        messages: {
          total: totalMessages,
          unread: unreadMessages,
        },
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    res.status(500).json({
      success: false,
      message: "خطا در دریافت آمار داشبورد",
    });
  }
}

