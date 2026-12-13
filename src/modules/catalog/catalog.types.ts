
export type CatalogStatus = 0 | 1;

export interface Category {
  id: number;
  name: string;
  description: string | null;
  isActive: CatalogStatus;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  id: number;
  categoryId: number | null;
  name: string;
  slug: string;
  description: string | null;
  productType: string;
  referencePrice: string | null;
  minQuantity: number;
  maxQuantity: number | null;
  quantityStep: number;
  isAvailable: CatalogStatus;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface ProductVariant {
  id: number;
  productId: number;
  name: string;
  description: string | null;
  unit: string;
  minQuantity: number;
  maxQuantity: number | null;
  quantityStep: number;
  isActive: CatalogStatus;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCategoryInput {
  name: string;
  description?: string | null;
  isActive?: CatalogStatus;
  sortOrder?: number;
}

export interface UpdateCategoryInput {
  name?: string;
  description?: string | null;
  isActive?: CatalogStatus;
  sortOrder?: number;
}

export interface CreateProductInput {
  categoryId?: number | null;
  name: string;
  slug: string;
  description?: string | null;
  productType: string;
  referencePrice?: string | null;
  minQuantity: number;
  maxQuantity?: number | null;
  quantityStep?: number;
  isAvailable?: CatalogStatus;
}

export interface UpdateProductInput {
  categoryId?: number | null;
  name?: string;
  slug?: string;
  description?: string | null;
  productType?: string;
  referencePrice?: string | null;
  minQuantity?: number;
  maxQuantity?: number | null;
  quantityStep?: number;
  isAvailable?: CatalogStatus;
}

export interface CreateProductVariantInput {
  name: string;
  description?: string | null;
  unit: string;
  minQuantity: number;
  maxQuantity?: number | null;
  quantityStep?: number;
  isActive?: CatalogStatus;
  sortOrder?: number;
}

export interface UpdateProductVariantInput {
  name?: string;
  description?: string | null;
  unit?: string;
  minQuantity?: number;
  maxQuantity?: number | null;
  quantityStep?: number;
  isActive?: CatalogStatus;
  sortOrder?: number;
}

export interface ProductWithVariants extends Product {
  variants: ProductVariant[];
}
