
import api from "./api";
import type { Admin, AdminProfileResponse } from "../types/auth";

interface DashboardResponse {
  success: boolean;
  data: {
    projects: {
      total: number;
      published: number;
    };
    skills: {
      total: number;
    };
    articles: {
      total: number;
      published: number;
    };
    messages: {
      total: number;
      unread: number;
    };
  };
}

export async function getAdminProfile(): Promise<
  Admin & { createdAt: string }
> {
  const response = await api.get<AdminProfileResponse>(
    "/admin/profile"
  );

  return response.data.data;
}

export async function getDashboardStats() {
  const response = await api.get<DashboardResponse>(
    "/admin/dashboard"
  );

  return response.data.data;
}
