
import api from "./api";
import type { Product } from "./products";

export interface ProductInput {
  name: string;
  slug: string;
  sku: string;
  shortDescription?: string;
  description?: string;
  price: number;
  discountPercent: number;
  discountPrice?: number | null;
  weight: number;
  specs: Record<string, unknown>;
  categoryId: string;
  brandId: string;
  isNew: boolean;
  isBestSeller: boolean;
  isActive: boolean;
}

export async function getAdminProducts(): Promise<Product[]> {
  const response = await api.get("/admin/products");
  return response.data.data;
}

export async function createAdminProduct(
  data: ProductInput,
): Promise<Product> {
  const response = await api.post("/admin/products", data);
  return response.data.data;
}

export async function updateAdminProduct(
  id: number,
  data: ProductInput,
): Promise<Product> {
  const response = await api.put(`/admin/products/${id}`, data);
  return response.data.data;
}

export async function deleteAdminProduct(id: number): Promise<void> {
  await api.delete(`/admin/products/${id}`);
}
