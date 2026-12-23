import express from "express";
import cors from "cors";
import helmet from "helmet";

import projectRoutes from "./routes/project.routes.js";
import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import skillRoutes from "./routes/skill.routes.js";
import blogRoutes from "./routes/blog.routes.js";
import contactRoutes from "./routes/contact.routes.js";
import profileRoutes from "./routes/profile.routes.js";
import aboutRoutes from "./routes/about.routes.js";
import path from "node:path";

const app = express();
const uploadsDirectory = path.resolve(
  process.cwd(),
  "uploads"
);
app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);
const allowedOrigins = [
  "http://localhost:5173",
  process.env.CORS_ORIGIN,
].filter((origin): origin is string => Boolean(origin));

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));

// ارائه امن فایل‌های تصویری پروژه
app.use(
  "/uploads",
  express.static(uploadsDirectory, {
    dotfiles: "deny",
    index: false,
    fallthrough: false,
  })
);
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Portfolio API is running",
  });
});
app.use("/api/projects", projectRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/blog", blogRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/about-items", aboutRoutes);

// Error Handler
app.use(
  (
    error: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    const statusCode =
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      typeof error.status === "number" &&
      error.status >= 400 &&
      error.status < 600
        ? error.status
        : 500;
    if (statusCode === 500) {
      console.error("Internal server error.");
    }
    res.status(statusCode).json({
      success: false,
      message:
        statusCode === 403
          ? "دسترسی به این فایل مجاز نیست"
          : statusCode === 404
            ? "منبع موردنظر پیدا نشد"
            : statusCode === 400
              ? "درخواست نامعتبر است"
              : "خطای داخلی سرور",
    });
  }
);
export default app;
