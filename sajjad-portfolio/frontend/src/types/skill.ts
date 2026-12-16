
export interface Skill {
  id: number;
  name: string;
  category: string;
  level: number;
  icon: string | null;
  descriptionFa: string | null;
  descriptionEn: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface SkillsResponse {
  success: boolean;
  data: Skill[];
}
