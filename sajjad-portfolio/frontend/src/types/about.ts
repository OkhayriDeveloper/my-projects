export interface AboutItem {
  id: number;
  titleFa: string;
  titleEn: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AboutItemsResponse {
  success: boolean;
  data: AboutItem[];
}

export interface AboutItemResponse {
  success: boolean;
  message?: string;
  data: AboutItem;
}

export interface DeleteAboutItemResponse {
  success: boolean;
  message: string;
}

export interface AboutItemPayload {
  titleFa: string;
  titleEn: string;
  sortOrder: number;
}