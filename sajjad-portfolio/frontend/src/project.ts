
export interface Project {
  id: number;
  titleFa: string;
  titleEn: string;
  slug: string;
  category: string;
  descriptionFa: string;
  descriptionEn: string;
  imageUrl: string | null;
  demoUrl: string | null;
  githubUrl: string | null;
  featured: boolean;
  isPublished: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectsResponse {
  success: boolean;
  data: Project[];
}
