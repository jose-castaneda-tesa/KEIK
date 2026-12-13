
import {
  ResultSetHeader,
  RowDataPacket,
} from "mysql2/promise";

import pool from "../../config/database";
import {
  Campaign,
  CampaignType,
  CreateCampaignInput,
  UpdateCampaignInput,
  CampaignProduct,
  CampaignProductItem,
} from "./campaigns.types";

export class CampaignProductNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CampaignProductNotFoundError";
  }
}

interface CampaignRow extends RowDataPacket {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  campaignType: CampaignType;
  startsAt: Date | null;
  endsAt: Date | null;
  isPublished: 0 | 1;
  createdAt: Date;
  updatedAt: Date;
}

interface CampaignProductRow extends RowDataPacket {
  id: number;
  categoryId: number | null;
  name: string;
  slug: string;
  description: string | null;
  productType: string;
  referencePrice: string;
  minQuantity: number;
  maxQuantity: number | null;
  quantityStep: number;
  isAvailable: 0 | 1;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  sortOrder: number;
}

interface ProductExistsRow extends RowDataPacket {
  id: number;
}

const CAMPAIGN_COLUMNS = `
  id,
  name,
  slug,
  description,
  campaign_type AS campaignType,
  starts_at AS startsAt,
  ends_at AS endsAt,
  is_published AS isPublished,
  created_at AS createdAt,
  updated_at AS updatedAt
`;

export async function findAllCampaigns(): Promise<Campaign[]> {
  const [rows] = await pool.query<CampaignRow[]>(
    `SELECT ${CAMPAIGN_COLUMNS}
     FROM campaigns
     ORDER BY created_at DESC, id DESC`
  );

  return rows;
}

export async function findPublishedCampaigns(): Promise<Campaign[]> {
  const [rows] = await pool.query<CampaignRow[]>(
    `SELECT ${CAMPAIGN_COLUMNS}
     FROM campaigns
     WHERE is_published = 1
       AND (starts_at IS NULL OR starts_at <= UTC_TIMESTAMP(3))
       AND (ends_at IS NULL OR UTC_TIMESTAMP(3) < ends_at)
     ORDER BY created_at DESC, id DESC`
  );

  return rows;
}

export async function findCampaignById(
  id: number
): Promise<Campaign | null> {
  const [rows] = await pool.query<CampaignRow[]>(
    `SELECT ${CAMPAIGN_COLUMNS}
     FROM campaigns
     WHERE id = ?
     LIMIT 1`,
    [id]
  );

  return rows[0] ?? null;
}

export async function findCampaignBySlug(
  slug: string
): Promise<Campaign | null> {
  const [rows] = await pool.query<CampaignRow[]>(
    `SELECT ${CAMPAIGN_COLUMNS}
     FROM campaigns
     WHERE slug = ?
       AND is_published = 1
       AND (starts_at IS NULL OR starts_at <= UTC_TIMESTAMP(3))
       AND (ends_at IS NULL OR UTC_TIMESTAMP(3) < ends_at)
     LIMIT 1`,
    [slug]
  );

  return rows[0] ?? null;
}

export async function createCampaign(
  input: CreateCampaignInput
): Promise<number> {
  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO campaigns (
       name,
       slug,
       description,
       campaign_type,
       starts_at,
       ends_at,
       is_published
     ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      input.name,
      input.slug,
      input.description ?? null,
      input.campaignType,
      input.startsAt ?? null,
      input.endsAt ?? null,
      input.isPublished ?? 0,
    ]
  );

  return result.insertId;
}

export async function updateCampaign(
  id: number,
  input: UpdateCampaignInput
): Promise<boolean> {
  const fields: string[] = [];
  const values: (
  | string
  | number
  | Date
  | null
)[] = [];

  const columnMap: Record<string, string> = {
    name: "name",
    slug: "slug",
    description: "description",
    campaignType: "campaign_type",
    startsAt: "starts_at",
    endsAt: "ends_at",
    isPublished: "is_published",
  };

  for (const [key, value] of Object.entries(input)) {
    const column = columnMap[key];

    if (!column) continue;

    fields.push(`${column} = ?`);
    values.push(value);
  }

  if (fields.length === 0) return false;

  values.push(id);

  const [result] = await pool.execute<ResultSetHeader>(
    `UPDATE campaigns
     SET ${fields.join(", ")}
     WHERE id = ?`,
    values
  );

  return result.affectedRows > 0;
}

export async function updateCampaignPublication(
  id: number,
  isPublished: 0 | 1
): Promise<boolean> {
  const [result] = await pool.execute<ResultSetHeader>(
    `UPDATE campaigns
     SET is_published = ?
     WHERE id = ?`,
    [isPublished, id]
  );

  return result.affectedRows > 0;
}



export async function findCampaignProducts(
  campaignId: number
): Promise<CampaignProductItem[]> {
  const [rows] = await pool.query<CampaignProductRow[]>(
    `SELECT
       p.id,
       p.category_id AS categoryId,
       p.name,
       p.slug,
       p.description,
       p.product_type AS productType,
       p.reference_price AS referencePrice,
       p.min_quantity AS minQuantity,
       p.max_quantity AS maxQuantity,
       p.quantity_step AS quantityStep,
       p.is_available AS isAvailable,
       p.created_at AS createdAt,
       p.updated_at AS updatedAt,
       p.deleted_at AS deletedAt,
       cp.sort_order AS sortOrder
     FROM campaign_products cp
     INNER JOIN products p
       ON p.id = cp.product_id
     WHERE cp.campaign_id = ?
       AND cp.is_active = 1
       AND p.deleted_at IS NULL
     ORDER BY cp.sort_order ASC, p.id ASC`,
    [campaignId]
  );

  return rows;
}



export async function replaceCampaignProducts(
  campaignId: number,
  products: Array<{
    productId: number;
    sortOrder: number;
  }>
): Promise<void> {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Validar que todos los productos existan y no estén eliminados.
    for (const product of products) {
      const [existingProducts] = await connection.query<ProductExistsRow[]>(
        `SELECT id
         FROM products
         WHERE id = ?
           AND deleted_at IS NULL
         LIMIT 1
         FOR UPDATE`,
        [product.productId]
      );

            if (existingProducts.length === 0) {
        throw new CampaignProductNotFoundError(
          `El producto ${product.productId} no existe o está eliminado.`
        );
      }
    }

    // Desactivar las relaciones anteriores de la campaña.
    await connection.execute(
      `UPDATE campaign_products
       SET is_active = 0
       WHERE campaign_id = ?`,
      [campaignId]
    );

    // Insertar o reactivar las relaciones solicitadas.
    for (const product of products) {
      await connection.execute(
        `INSERT INTO campaign_products (
           campaign_id,
           product_id,
           sort_order,
           is_active
         ) VALUES (?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE
           sort_order = ?,
           is_active = 1`,
        [
          campaignId,
          product.productId,
          product.sortOrder,
          product.sortOrder,
        ]
      );
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
