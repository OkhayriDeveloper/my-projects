
import api from "./api";
import type { Project, ProjectsResponse } from "../types/project";


export interface ProjectPayload {
  titleFa: string;
  titleEn: string;
  slug: string;
  category: string;
  descriptionFa: string;
  descriptionEn: string;

  // اطلاعات تکمیلی پروژه
  technologies: string;
  featuresFa: string | null;
  featuresEn: string | null;

  imageUrl: string | null;
  demoUrl: string | null;
  githubUrl: string | null;
  featured: boolean;
  isPublished: boolean;
  sortOrder: number;
}


// دریافت پروژه‌های منتشرشده
export async function getProjects(): Promise<Project[]> {
  const response = await api.get<ProjectsResponse>("/projects");
  return response.data.data;
}
// دریافت یک پروژه با استفاده از اسلاگ
export async function getProjectBySlug(
  slug: string
): Promise<Project> {
  const response = await api.get<{
    success: boolean;
    data: Project;
  }>(`/projects/${encodeURIComponent(slug)}`);

  return response.data.data;
}
// دریافت تمام پروژه‌ها مخصوص مدیر
// دریافت تمام پروژه‌ها مخصوص مدیر
export async function getAllAdminProjects(): Promise<Project[]> {
  const response = await api.get<ProjectsResponse>(
    "/projects/admin/all"
  );

  return response.data.data;
}

// افزودن پروژه
export async function createProject(
  payload: ProjectPayload
): Promise<Project> {
  const response = await api.post<{
    success: boolean;
    data: Project;
  }>("/projects", payload);

  return response.data.data;
}

// ویرایش پروژه
export async function updateProject(
  id: number,
  payload: Partial<ProjectPayload>
): Promise<Project> {
  const response = await api.put<{
    success: boolean;
    data: Project;
  }>(`/projects/${id}`, payload);

  return response.data.data;
}

// حذف پروژه
export async function deleteProject(id: number): Promise<void> {
  await api.delete(`/projects/${id}`);
}
