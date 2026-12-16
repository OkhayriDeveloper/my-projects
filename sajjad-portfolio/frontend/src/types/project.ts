
export interface Project {
  id: number;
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
  createdAt: string;
  updatedAt: string;
}

export interface ProjectsResponse {
  success: boolean;
  data: Project[];
}
