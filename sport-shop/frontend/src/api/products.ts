import api from "./api";

export interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  shortDescription?: string | null;
  description?: string | null;
  price: number;
  discountPercent: number;
  discountPrice?: number | null;
  weight: number;
  specs: Record<string, unknown>;
  isNew: boolean;
  isBestSeller: boolean;
  ratingAvg: number;
  ratingCount: number;
  soldCount: number;
  isActive: boolean;

  brand: {
    id: string;
    name: string;
    slug: string;
  };

  category: {
    id: string;
    name: string;
    slug: string;
    image?: string | null;
  };

  variants: {
    id: number;
    sku: string;
    color: string;
    colorHex?: string | null;
    size: string;
    stock: number;
  }[];

  images: {
    id: number;
    url: string;
    alt?: string | null;
    sortOrder: number;
    isMain: boolean;
  }[];
}

export async function getProducts(): Promise<Product[]> {
  const response = await api.get("/products");

  return response.data.data;
}

export async function getProductById(
  id: number,
): Promise<Product> {
  const response = await api.get(`/products/${id}`);

  return response.data.data;
}
