
export interface Article {
  id: number;
  titleFa: string;
  titleEn: string;
  slug: string;
  excerptFa: string;
  excerptEn: string;
  contentFa: string;
  contentEn: string;
  coverImage: string | null;
  isPublished: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ArticlesResponse {
  success: boolean;
  data: Article[];
}
