import { ResultSetHeader, RowDataPacket } from "mysql2";
import pool from "../../config/database";
import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryInput,
  Product,
  CreateProductInput,
  UpdateProductInput,
  ProductVariant,
  CreateProductVariantInput,
  UpdateProductVariantInput,
} from "./catalog.types";

interface CategoryRow extends RowDataPacket {
  id: number;
  name: string;
  description: string | null;
  isActive: number;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const CATEGORY_COLUMNS = `
  id,
  name,
  description,
  is_active AS isActive,
  sort_order AS sortOrder,
  created_at AS createdAt,
  updated_at AS updatedAt
`;

interface ProductRow extends RowDataPacket {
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
  isAvailable: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

const PRODUCT_COLUMNS = `
  id,
  category_id AS categoryId,
  name,
  slug,
  description,
  product_type AS productType,
  CAST(reference_price AS CHAR) AS referencePrice,
  min_quantity AS minQuantity,
  max_quantity AS maxQuantity,
  quantity_step AS quantityStep,
  is_available AS isAvailable,
  created_at AS createdAt,
  updated_at AS updatedAt,
  deleted_at AS deletedAt
`;

interface ProductVariantRow extends RowDataPacket {
  id: number;
  productId: number;
  name: string;
  description: string | null;
  unit: string;
  minQuantity: number;
  maxQuantity: number | null;
  quantityStep: number;
  isActive: number;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const PRODUCT_VARIANT_COLUMNS = `
  id,
  product_id AS productId,
  name,
  description,
  unit,
  min_quantity AS minQuantity,
  max_quantity AS maxQuantity,
  quantity_step AS quantityStep,
  is_active AS isActive,
  sort_order AS sortOrder,
  created_at AS createdAt,
  updated_at AS updatedAt
`;

export async function findAllCategories(
  includeInactive = false,
): Promise<Category[]> {
  const [rows] = await pool.execute<CategoryRow[]>(
    `
      SELECT ${CATEGORY_COLUMNS}
      FROM categories
      ${includeInactive ? "" : "WHERE is_active = 1"}
      ORDER BY sort_order ASC, name ASC
    `,
  );

  return rows.map((row) => ({
    ...row,
    isActive: row.isActive as 0 | 1,
  }));
}

export async function findCategoryById(
  id: number,
): Promise<Category | null> {
  const [rows] = await pool.execute<CategoryRow[]>(
    `
      SELECT ${CATEGORY_COLUMNS}
      FROM categories
      WHERE id = ?
      LIMIT 1
    `,
    [id],
  );

  if (rows.length === 0) return null;

  const row = rows[0];

  return {
    ...row,
    isActive: row.isActive as 0 | 1,
  };
}

export async function createCategory(
  input: CreateCategoryInput,
): Promise<number> {
  const [result] = await pool.execute<ResultSetHeader>(
    `
      INSERT INTO categories (
        name,
        description,
        is_active,
        sort_order
      )
      VALUES (?, ?, ?, ?)
    `,
    [
      input.name,
      input.description ?? null,
      input.isActive ?? 1,
      input.sortOrder ?? 0,
    ],
  );

  return result.insertId;
}

export async function updateCategory(
  id: number,
  input: UpdateCategoryInput,
): Promise<boolean> {
  const fields: string[] = [];
  const values: Array<string | number | null> = [];

  if (input.name !== undefined) {
    fields.push("name = ?");
    values.push(input.name);
  }

  if (input.description !== undefined) {
    fields.push("description = ?");
    values.push(input.description);
  }

  if (input.isActive !== undefined) {
    fields.push("is_active = ?");
    values.push(input.isActive);
  }

  if (input.sortOrder !== undefined) {
    fields.push("sort_order = ?");
    values.push(input.sortOrder);
  }

  if (fields.length === 0) return false;

  values.push(id);

  const [result] = await pool.execute<ResultSetHeader>(
    `
      UPDATE categories
      SET ${fields.join(", ")}
      WHERE id = ?
    `,
    values,
  );

  return result.affectedRows > 0;
}

export async function findAllProducts(
  includeUnavailable = false,
): Promise<Product[]> {
  const [rows] = await pool.execute<ProductRow[]>(
    `
      SELECT ${PRODUCT_COLUMNS}
      FROM products
      WHERE deleted_at IS NULL
      ${includeUnavailable ? "" : "AND is_available = 1"}
      ORDER BY name ASC
    `,
  );

  return rows.map((row) => ({
    ...row,
    isAvailable: row.isAvailable as 0 | 1,
  }));
}

export async function findProductById(
  id: number,
): Promise<Product | null> {
  const [rows] = await pool.execute<ProductRow[]>(
    `
      SELECT ${PRODUCT_COLUMNS}
      FROM products
      WHERE id = ?
        AND deleted_at IS NULL
      LIMIT 1
    `,
    [id],
  );

  if (rows.length === 0) return null;

  const row = rows[0];

  return {
    ...row,
    isAvailable: row.isAvailable as 0 | 1,
  };
}

export async function findProductBySlug(
  slug: string,
): Promise<Product | null> {
  const [rows] = await pool.execute<ProductRow[]>(
    `
      SELECT ${PRODUCT_COLUMNS}
      FROM products
      WHERE slug = ?
      LIMIT 1
    `,
    [slug],
  );

  if (rows.length === 0) return null;

  const row = rows[0];

  return {
    ...row,
    isAvailable: row.isAvailable as 0 | 1,
  };
}

export async function createProduct(
  input: CreateProductInput,
): Promise<number> {
  const [result] = await pool.execute<ResultSetHeader>(
    `
      INSERT INTO products (
        category_id,
        name,
        slug,
        description,
        product_type,
        reference_price,
        min_quantity,
        max_quantity,
        quantity_step,
        is_available
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      input.categoryId ?? null,
      input.name,
      input.slug,
      input.description ?? null,
      input.productType,
      input.referencePrice ?? null,
      input.minQuantity,
      input.maxQuantity ?? null,
      input.quantityStep ?? 1,
      input.isAvailable ?? 1,
    ],
  );

  return result.insertId;
}

export async function updateProduct(
  id: number,
  input: UpdateProductInput,
): Promise<boolean> {
  const fields: string[] = [];
  const values: Array<string | number | null> = [];

  const columnMap = {
    categoryId: "category_id",
    name: "name",
    slug: "slug",
    description: "description",
    productType: "product_type",
    referencePrice: "reference_price",
    minQuantity: "min_quantity",
    maxQuantity: "max_quantity",
    quantityStep: "quantity_step",
    isAvailable: "is_available",
  } as const;

  for (const key of Object.keys(columnMap) as Array<keyof typeof columnMap>) {
    const value = input[key];

    if (value !== undefined) {
      fields.push(`${columnMap[key]} = ?`);
      values.push(value as string | number | null);
    }
  }

  if (fields.length === 0) return false;

  values.push(id);

  const [result] = await pool.execute<ResultSetHeader>(
    `
      UPDATE products
      SET ${fields.join(", ")}
      WHERE id = ?
        AND deleted_at IS NULL
    `,
    values,
  );

  return result.affectedRows > 0;
}

export async function softDeleteProduct(
  id: number,
): Promise<boolean> {
  const [result] = await pool.execute<ResultSetHeader>(
    `
      UPDATE products
      SET deleted_at = UTC_TIMESTAMP(3),
          is_available = 0
      WHERE id = ?
        AND deleted_at IS NULL
    `,
    [id],
  );

  return result.affectedRows > 0;
}

export async function findVariantsByProductId(
  productId: number,
  includeInactive = false,
): Promise<ProductVariant[]> {
  const [rows] = await pool.execute<ProductVariantRow[]>(
    `
      SELECT ${PRODUCT_VARIANT_COLUMNS}
      FROM product_variants
      WHERE product_id = ?
      ${includeInactive ? "" : "AND is_active = 1"}
      ORDER BY sort_order ASC, name ASC
    `,
    [productId],
  );

  return rows.map((row) => ({
    ...row,
    isActive: row.isActive as 0 | 1,
  }));
}

export async function findVariantById(
  variantId: number,
  productId: number,
): Promise<ProductVariant | null> {
  const [rows] = await pool.execute<ProductVariantRow[]>(
    `
      SELECT ${PRODUCT_VARIANT_COLUMNS}
      FROM product_variants
      WHERE id = ?
        AND product_id = ?
      LIMIT 1
    `,
    [variantId, productId],
  );

  if (rows.length === 0) return null;

  const row = rows[0];

  return {
    ...row,
    isActive: row.isActive as 0 | 1,
  };
}

export async function createProductVariant(
  productId: number,
  input: CreateProductVariantInput,
): Promise<number> {
  const [result] = await pool.execute<ResultSetHeader>(
    `
      INSERT INTO product_variants (
        product_id,
        name,
        description,
        unit,
        min_quantity,
        max_quantity,
        quantity_step,
        is_active,
        sort_order
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      productId,
      input.name,
      input.description ?? null,
      input.unit,
      input.minQuantity,
      input.maxQuantity ?? null,
      input.quantityStep ?? 1,
      input.isActive ?? 1,
      input.sortOrder ?? 0,
    ],
  );

  return result.insertId;
}

export async function updateProductVariant(
  variantId: number,
  productId: number,
  input: UpdateProductVariantInput,
): Promise<boolean> {
  const fields: string[] = [];
  const values: Array<string | number | null> = [];

  const columnMap = {
    name: "name",
    description: "description",
    unit: "unit",
    minQuantity: "min_quantity",
    maxQuantity: "max_quantity",
    quantityStep: "quantity_step",
    isActive: "is_active",
    sortOrder: "sort_order",
  } as const;

  for (const key of Object.keys(columnMap) as Array<keyof typeof columnMap>) {
    const value = input[key];

    if (value !== undefined) {
      fields.push(`${columnMap[key]} = ?`);
      values.push(value as string | number | null);
    }
  }

  if (fields.length === 0) return false;

  values.push(variantId, productId);

  const [result] = await pool.execute<ResultSetHeader>(
    `
      UPDATE product_variants
      SET ${fields.join(", ")}
      WHERE id = ?
        AND product_id = ?
    `,
    values,
  );

  return result.affectedRows > 0;
}

export async function deactivateProductVariant(
  variantId: number,
  productId: number,
): Promise<boolean> {
  const [result] = await pool.execute<ResultSetHeader>(
    `
      UPDATE product_variants
      SET is_active = 0
      WHERE id = ?
        AND product_id = ?
        AND is_active = 1
    `,
    [variantId, productId],
  );

  return result.affectedRows > 0;
}