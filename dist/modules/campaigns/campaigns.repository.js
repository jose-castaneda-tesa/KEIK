"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CampaignProductNotFoundError = void 0;
exports.findAllCampaigns = findAllCampaigns;
exports.findPublishedCampaigns = findPublishedCampaigns;
exports.findCampaignById = findCampaignById;
exports.findCampaignBySlug = findCampaignBySlug;
exports.createCampaign = createCampaign;
exports.updateCampaign = updateCampaign;
exports.updateCampaignPublication = updateCampaignPublication;
exports.findCampaignProducts = findCampaignProducts;
exports.replaceCampaignProducts = replaceCampaignProducts;
const database_1 = __importDefault(require("../../config/database"));
class CampaignProductNotFoundError extends Error {
    constructor(message) {
        super(message);
        this.name = "CampaignProductNotFoundError";
    }
}
exports.CampaignProductNotFoundError = CampaignProductNotFoundError;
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
async function findAllCampaigns() {
    const [rows] = await database_1.default.query(`SELECT ${CAMPAIGN_COLUMNS}
     FROM campaigns
     ORDER BY created_at DESC, id DESC`);
    return rows;
}
async function findPublishedCampaigns() {
    const [rows] = await database_1.default.query(`SELECT ${CAMPAIGN_COLUMNS}
     FROM campaigns
     WHERE is_published = 1
       AND (starts_at IS NULL OR starts_at <= UTC_TIMESTAMP(3))
       AND (ends_at IS NULL OR UTC_TIMESTAMP(3) < ends_at)
     ORDER BY created_at DESC, id DESC`);
    return rows;
}
async function findCampaignById(id) {
    const [rows] = await database_1.default.query(`SELECT ${CAMPAIGN_COLUMNS}
     FROM campaigns
     WHERE id = ?
     LIMIT 1`, [id]);
    return rows[0] ?? null;
}
async function findCampaignBySlug(slug) {
    const [rows] = await database_1.default.query(`SELECT ${CAMPAIGN_COLUMNS}
     FROM campaigns
     WHERE slug = ?
       AND is_published = 1
       AND (starts_at IS NULL OR starts_at <= UTC_TIMESTAMP(3))
       AND (ends_at IS NULL OR UTC_TIMESTAMP(3) < ends_at)
     LIMIT 1`, [slug]);
    return rows[0] ?? null;
}
async function createCampaign(input) {
    const [result] = await database_1.default.execute(`INSERT INTO campaigns (
       name,
       slug,
       description,
       campaign_type,
       starts_at,
       ends_at,
       is_published
     ) VALUES (?, ?, ?, ?, ?, ?, ?)`, [
        input.name,
        input.slug,
        input.description ?? null,
        input.campaignType,
        input.startsAt ?? null,
        input.endsAt ?? null,
        input.isPublished ?? 0,
    ]);
    return result.insertId;
}
async function updateCampaign(id, input) {
    const fields = [];
    const values = [];
    const columnMap = {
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
        if (!column)
            continue;
        fields.push(`${column} = ?`);
        values.push(value);
    }
    if (fields.length === 0)
        return false;
    values.push(id);
    const [result] = await database_1.default.execute(`UPDATE campaigns
     SET ${fields.join(", ")}
     WHERE id = ?`, values);
    return result.affectedRows > 0;
}
async function updateCampaignPublication(id, isPublished) {
    const [result] = await database_1.default.execute(`UPDATE campaigns
     SET is_published = ?
     WHERE id = ?`, [isPublished, id]);
    return result.affectedRows > 0;
}
async function findCampaignProducts(campaignId) {
    const [rows] = await database_1.default.query(`SELECT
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
     ORDER BY cp.sort_order ASC, p.id ASC`, [campaignId]);
    return rows;
}
async function replaceCampaignProducts(campaignId, products) {
    const connection = await database_1.default.getConnection();
    try {
        await connection.beginTransaction();
        // Validar que todos los productos existan y no estén eliminados.
        for (const product of products) {
            const [existingProducts] = await connection.query(`SELECT id
         FROM products
         WHERE id = ?
           AND deleted_at IS NULL
         LIMIT 1
         FOR UPDATE`, [product.productId]);
            if (existingProducts.length === 0) {
                throw new CampaignProductNotFoundError(`El producto ${product.productId} no existe o está eliminado.`);
            }
        }
        // Desactivar las relaciones anteriores de la campaña.
        await connection.execute(`UPDATE campaign_products
       SET is_active = 0
       WHERE campaign_id = ?`, [campaignId]);
        // Insertar o reactivar las relaciones solicitadas.
        for (const product of products) {
            await connection.execute(`INSERT INTO campaign_products (
           campaign_id,
           product_id,
           sort_order,
           is_active
         ) VALUES (?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE
           sort_order = ?,
           is_active = 1`, [
                campaignId,
                product.productId,
                product.sortOrder,
                product.sortOrder,
            ]);
        }
        await connection.commit();
    }
    catch (error) {
        await connection.rollback();
        throw error;
    }
    finally {
        connection.release();
    }
}
//# sourceMappingURL=campaigns.repository.js.map