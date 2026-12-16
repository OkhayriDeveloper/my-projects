import { prisma } from "../config/prisma";
import { Prisma } from "../generated/client";

export async function getProducts() {
  return prisma.product.findMany({
    include: {
      brand: true,
      category: true,
      variants: true,
      images: {
        orderBy: {
          sortOrder: "asc",
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getProductById(id: number) {
  return prisma.product.findUnique({
    where: {
      id,
    },
    include: {
      brand: true,
      category: true,
      variants: true,
      images: {
        orderBy: {
          sortOrder: "asc",
        },
      },
    },
  });
}

export async function createProduct(data: {
  name: string;
  slug: string;
  sku: string;
  shortDescription?: string;
  description?: string;
  price: number;
  discountPercent?: number;
  discountPrice?: number;
  weight?: number;
  specs?: Prisma.InputJsonValue;
  categoryId: string;
  brandId: string;
  isNew?: boolean;
  isBestSeller?: boolean;
  isActive?: boolean;
}) {
  return prisma.product.create({
    data: {
      name: data.name,
      slug: data.slug,
      sku: data.sku,
      shortDescription: data.shortDescription,
      description: data.description,
      price: data.price,
      discountPercent: data.discountPercent ?? 0,
      discountPrice: data.discountPrice,
      weight: data.weight ?? 0,
      specs: data.specs ?? {},

      isNew: data.isNew ?? false,
      isBestSeller: data.isBestSeller ?? false,
      isActive: data.isActive ?? true,

      category: {
        connect: {
          id: data.categoryId,
        },
      },

      brand: {
        connect: {
          id: data.brandId,
        },
      },
    },

    include: {
      brand: true,
      category: true,
      variants: true,
      images: true,
    },
  });
}

export async function updateProduct(
  id: number,
  data: {
    name?: string;
    slug?: string;
    sku?: string;
    shortDescription?: string;
    description?: string;
    price?: number;
    discountPercent?: number;
    discountPrice?: number;
    weight?: number;
    specs?: Prisma.InputJsonValue;
    categoryId?: string;
    brandId?: string;
    isNew?: boolean;
    isBestSeller?: boolean;
    isActive?: boolean;
  },
) {
  const updateData: Prisma.ProductUpdateInput = {
    name: data.name,
    slug: data.slug,
    sku: data.sku,
    shortDescription: data.shortDescription,
    description: data.description,
    price: data.price,
    discountPercent: data.discountPercent,
    discountPrice: data.discountPrice,
    weight: data.weight,
    specs: data.specs,
    isNew: data.isNew,
    isBestSeller: data.isBestSeller,
    isActive: data.isActive,
  };

  if (data.categoryId) {
    updateData.category = {
      connect: {
        id: data.categoryId,
      },
    };
  }

  if (data.brandId) {
    updateData.brand = {
      connect: {
        id: data.brandId,
      },
    };
  }

  return prisma.product.update({
    where: {
      id,
    },
    data: updateData,

    include: {
      brand: true,
      category: true,
      variants: true,
      images: {
        orderBy: {
          sortOrder: "asc",
        },
      },
    },
  });
}

export async function deleteProduct(id: number) {
  return prisma.product.delete({
    where: {
      id,
    },
  });
}