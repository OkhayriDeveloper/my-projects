
import api from "./api";
import type { Skill, SkillsResponse } from "../types/skill";

export interface SkillPayload {
  name: string;
  category: string;
  level: number;
  icon: string | null;
  descriptionFa: string | null;
  descriptionEn: string | null;
  sortOrder: number;
}

interface SkillResponse {
  success: boolean;
  message?: string;
  data: Skill;
}

interface DeleteSkillResponse {
  success: boolean;
  message: string;
}

// دریافت مهارت‌ها
export async function getSkills(): Promise<Skill[]> {
  const response = await api.get<SkillsResponse>("/skills");
  return response.data.data;
}

// افزودن مهارت
export async function createSkill(
  payload: SkillPayload
): Promise<Skill> {
  const response = await api.post<SkillResponse>(
    "/skills",
    payload
  );

  return response.data.data;
}


// ویرایش مهارت
export async function updateSkill(
  id: number,
  payload: Partial<SkillPayload>
): Promise<Skill> {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("شناسه مهارت نامعتبر است.");
  }

  const response = await api.put<SkillResponse>(
    `/skills/${id}`,
    payload
  );

  return response.data.data;
}

// حذف مهارت
export async function deleteSkill(
  id: number
): Promise<string> {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("شناسه مهارت نامعتبر است.");
  }

  const response = await api.delete<DeleteSkillResponse>(
    `/skills/${id}`
  );

  return response.data.message;
}