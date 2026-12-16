import api from "./api";

export interface ContactPayload {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface ContactResponse {
  success: boolean;
  message: string;
  data?: {
    id: number;
    createdAt: string;
  };
}

interface ContactListResponse {
  success: boolean;
  data: ContactMessage[];
}

interface SingleContactResponse {
  success: boolean;
  data: ContactMessage;
}

export async function sendContactMessage(
  payload: ContactPayload
): Promise<ContactResponse> {
  const response = await api.post<ContactResponse>(
    "/contact",
    payload
  );

  return response.data;
}

// دریافت تمام پیام‌ها در پنل مدیریت
export async function getContactMessages(): Promise<ContactMessage[]> {
  const response = await api.get<ContactListResponse>("/contact");

  return response.data.data;
}

// دریافت جزئیات یک پیام
export async function getContactMessageById(
  id: number
): Promise<ContactMessage> {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("شناسه پیام نامعتبر است.");
  }

  const response = await api.get<SingleContactResponse>(
    `/contact/${id}`
  );

  return response.data.data;
}

// علامت‌گذاری پیام به‌عنوان خوانده‌شده
export async function markContactMessageAsRead(
  id: number
): Promise<void> {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("شناسه پیام نامعتبر است.");
  }

  await api.patch(`/contact/${id}/read`);
}

// حذف پیام
export async function deleteContactMessage(
  id: number
): Promise<void> {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("شناسه پیام نامعتبر است.");
  }

  await api.delete(`/contact/${id}`);
}