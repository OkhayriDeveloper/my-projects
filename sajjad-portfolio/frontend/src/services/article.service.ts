
import api from "./api";
import type { Article, ArticlesResponse } from "../types/article";

// اطلاعات موردنیاز برای ایجاد و ویرایش مقاله
export interface ArticlePayload {
  titleFa: string;
  titleEn: string;
  slug: string;
  excerptFa: string;
  excerptEn: string;
  contentFa: string;
  contentEn: string;
  coverImage: string | null;
  isPublished: boolean;
}

interface ArticleResponse {
  success: boolean;
  message?: string;
  data: Article;
}

interface DeleteArticleResponse {
  success: boolean;
  message: string;
}

// دریافت مقالات
export async function getArticles(): Promise<Article[]> {
  const response = await api.get<ArticlesResponse>("/blog");
  return response.data.data;
}
// دریافت تمام مقالات برای پنل مدیریت
export async function getAllAdminArticles(): Promise<Article[]> {
  const response = await api.get<ArticlesResponse>("/blog/admin/all");

  return response.data.data;
}

// افزودن مقاله
export async function createArticle(
  payload: ArticlePayload
): Promise<Article> {
  const response = await api.post<ArticleResponse>("/blog", payload);
  return response.data.data;
}

// ویرایش مقاله
export async function updateArticle(
  id: number,
  payload: Partial<ArticlePayload>
): Promise<Article> {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("شناسه مقاله نامعتبر است.");
  }

  const response = await api.put<ArticleResponse>(
    `/blog/${id}`,
    payload
  );

  return response.data.data;
}

// حذف مقاله
export async function deleteArticle(id: number): Promise<string> {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("شناسه مقاله نامعتبر است.");
  }

  const response = await api.delete<DeleteArticleResponse>(
    `/blog/${id}`
  );

  return response.data.message;
}
