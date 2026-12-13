"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.findAllCategories = findAllCategories;
exports.findCategoryById = findCategoryById;
exports.createCategory = createCategory;
exports.updateCategory = updateCategory;
exports.findAllProducts = findAllProducts;
exports.findProductById = findProductById;
exports.findProductBySlug = findProductBySlug;
exports.createProduct = createProduct;
exports.updateProduct = updateProduct;
exports.softDeleteProduct = softDeleteProduct;
exports.findVariantsByProductId = findVariantsByProductId;
exports.findVariantById = findVariantById;
exports.createProductVariant = createProductVariant;
exports.updateProductVariant = updateProductVariant;
exports.deactivateProductVariant = deactivateProductVariant;
const database_1 = __importDefault(require("../../config/database"));
const CATEGORY_COLUMNS = `
  id,
  name,
  description,
  is_active AS isActive,
  sort_order AS sortOrder,
  created_at AS createdAt,
  updated_at AS updatedAt
`;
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
async function findAllCategories(includeInactive = false) {
    const [rows] = await database_1.default.execute(`
      SELECT ${CATEGORY_COLUMNS}
      FROM categories
      ${includeInactive ? "" : "WHERE is_active = 1"}
      ORDER BY sort_order ASC, name ASC
    `);
    return rows.map((row) => ({
        ...row,
        isActive: row.isActive,
    }));
}
async function findCategoryById(id) {
    const [rows] = await database_1.default.execute(`
      SELECT ${CATEGORY_COLUMNS}
      FROM categories
      WHERE id = ?
      LIMIT 1
    `, [id]);
    if (rows.length === 0)
        return null;
    const row = rows[0];
    return {
        ...row,
        isActive: row.isActive,
    };
}
async function createCategory(input) {
    const [result] = await database_1.default.execute(`
      INSERT INTO categories (
        name,
        description,
        is_active,
        sort_order
      )
      VALUES (?, ?, ?, ?)
    `, [
        input.name,
        input.description ?? null,
        input.isActive ?? 1,
        input.sortOrder ?? 0,
    ]);
    return result.insertId;
}
async function updateCategory(id, input) {
    const fields = [];
    const values = [];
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
    if (fields.length === 0)
        return false;
    values.push(id);
    const [result] = await database_1.default.execute(`
      UPDATE categories
      SET ${fields.join(", ")}
      WHERE id = ?
    `, values);
    return result.affectedRows > 0;
}
async function findAllProducts(includeUnavailable = false) {
    const [rows] = await database_1.default.execute(`
      SELECT ${PRODUCT_COLUMNS}
      FROM products
      WHERE deleted_at IS NULL
      ${includeUnavailable ? "" : "AND is_available = 1"}
      ORDER BY name ASC
    `);
    return rows.map((row) => ({
        ...row,
        isAvailable: row.isAvailable,
    }));
}
async function findProductById(id) {
    const [rows] = await database_1.default.execute(`
      SELECT ${PRODUCT_COLUMNS}
      FROM products
      WHERE id = ?
        AND deleted_at IS NULL
      LIMIT 1
    `, [id]);
    if (rows.length === 0)
        return null;
    const row = rows[0];
    return {
        ...row,
        isAvailable: row.isAvailable,
    };
}
async function findProductBySlug(slug) {
    const [rows] = await database_1.default.execute(`
      SELECT ${PRODUCT_COLUMNS}
      FROM products
      WHERE slug = ?
      LIMIT 1
    `, [slug]);
    if (rows.length === 0)
        return null;
    const row = rows[0];
    return {
        ...row,
        isAvailable: row.isAvailable,
    };
}
async function createProduct(input) {
    const [result] = await database_1.default.execute(`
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
    `, [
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
    ]);
    return result.insertId;
}
async function updateProduct(id, input) {
    const fields = [];
    const values = [];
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
    };
    for (const key of Object.keys(columnMap)) {
        const value = input[key];
        if (value !== undefined) {
            fields.push(`${columnMap[key]} = ?`);
            values.push(value);
        }
    }
    if (fields.length === 0)
        return false;
    values.push(id);
    const [result] = await database_1.default.execute(`
      UPDATE products
      SET ${fields.join(", ")}
      WHERE id = ?
        AND deleted_at IS NULL
    `, values);
    return result.affectedRows > 0;
}
async function softDeleteProduct(id) {
    const [result] = await database_1.default.execute(`
      UPDATE products
      SET deleted_at = UTC_TIMESTAMP(3),
          is_available = 0
      WHERE id = ?
        AND deleted_at IS NULL
    `, [id]);
    return result.affectedRows > 0;
}
async function findVariantsByProductId(productId, includeInactive = false) {
    const [rows] = await database_1.default.execute(`
      SELECT ${PRODUCT_VARIANT_COLUMNS}
      FROM product_variants
      WHERE product_id = ?
      ${includeInactive ? "" : "AND is_active = 1"}
      ORDER BY sort_order ASC, name ASC
    `, [productId]);
    return rows.map((row) => ({
        ...row,
        isActive: row.isActive,
    }));
}
async function findVariantById(variantId, productId) {
    const [rows] = await database_1.default.execute(`
      SELECT ${PRODUCT_VARIANT_COLUMNS}
      FROM product_variants
      WHERE id = ?
        AND product_id = ?
      LIMIT 1
    `, [variantId, productId]);
    if (rows.length === 0)
        return null;
    const row = rows[0];
    return {
        ...row,
        isActive: row.isActive,
    };
}
async function createProductVariant(productId, input) {
    const [result] = await database_1.default.execute(`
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
    `, [
        productId,
        input.name,
        input.description ?? null,
        input.unit,
        input.minQuantity,
        input.maxQuantity ?? null,
        input.quantityStep ?? 1,
        input.isActive ?? 1,
        input.sortOrder ?? 0,
    ]);
    return result.insertId;
}
async function updateProductVariant(variantId, productId, input) {
    const fields = [];
    const values = [];
    const columnMap = {
        name: "name",
        description: "description",
        unit: "unit",
        minQuantity: "min_quantity",
        maxQuantity: "max_quantity",
        quantityStep: "quantity_step",
        isActive: "is_active",
        sortOrder: "sort_order",
    };
    for (const key of Object.keys(columnMap)) {
        const value = input[key];
        if (value !== undefined) {
            fields.push(`${columnMap[key]} = ?`);
            values.push(value);
        }
    }
    if (fields.length === 0)
        return false;
    values.push(variantId, productId);
    const [result] = await database_1.default.execute(`
      UPDATE product_variants
      SET ${fields.join(", ")}
      WHERE id = ?
        AND product_id = ?
    `, values);
    return result.affectedRows > 0;
}
async function deactivateProductVariant(variantId, productId) {
    const [result] = await database_1.default.execute(`
      UPDATE product_variants
      SET is_active = 0
      WHERE id = ?
        AND product_id = ?
        AND is_active = 1
    `, [variantId, productId]);
    return result.affectedRows > 0;
}
//# sourceMappingURL=catalog.repository.js.map