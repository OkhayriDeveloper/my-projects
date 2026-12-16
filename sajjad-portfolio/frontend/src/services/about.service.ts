import api from "./api";

import type {
  AboutItem,
  AboutItemsResponse,
  AboutItemResponse,
  DeleteAboutItemResponse,
  AboutItemPayload,
} from "../types/about";

// دریافت آیتم‌های درباره من
export async function getAboutItems(): Promise<AboutItem[]> {
  const response = await api.get<AboutItemsResponse>("/about-items");
  return response.data.data;
}

// افزودن آیتم
export async function createAboutItem(
  payload: AboutItemPayload
): Promise<AboutItem> {
  const response = await api.post<AboutItemResponse>(
    "/about-items",
    payload
  );

  return response.data.data;
}

// ویرایش آیتم
export async function updateAboutItem(
  id: number,
  payload: Partial<AboutItemPayload>
): Promise<AboutItem> {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("شناسه آیتم نامعتبر است.");
  }

  const response = await api.put<AboutItemResponse>(
    `/about-items/${id}`,
    payload
  );

  return response.data.data;
}

// حذف آیتم
export async function deleteAboutItem(
  id: number
): Promise<string> {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("شناسه آیتم نامعتبر است.");
  }

  const response = await api.delete<DeleteAboutItemResponse>(
    `/about-items/${id}`
  );

  return response.data.message;
}