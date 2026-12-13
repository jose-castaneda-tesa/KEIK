"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setCampaignProductsController = exports.updateCampaignPublicationController = exports.updateCampaignController = exports.createCampaignController = exports.adminGetCampaignController = exports.adminListCampaignsController = exports.getPublicCampaignController = exports.listPublicCampaignsController = void 0;
const audit_service_1 = require("../audit/audit.service");
const campaigns_service_1 = require("./campaigns.service");
const campaigns_validation_1 = require("./campaigns.validation");
function getAdmin(req) {
    return req.admin ?? null;
}
function parseId(value) {
    if (typeof value !== "string" ||
        !/^[1-9]\d*$/.test(value)) {
        throw new campaigns_validation_1.CampaignValidationError("El identificador proporcionado no es válido.");
    }
    const id = Number(value);
    if (!Number.isSafeInteger(id)) {
        throw new campaigns_validation_1.CampaignValidationError("El identificador proporcionado no es válido.");
    }
    return id;
}
function requireAuthenticatedAdmin(req, res) {
    const admin = getAdmin(req);
    if (!admin) {
        res.status(401).json({
            status: "error",
            message: "Autenticación requerida.",
        });
        return null;
    }
    return admin;
}
async function auditCampaignMutation(req, admin, action, campaignId, details = {}) {
    await (0, audit_service_1.recordAuditEvent)({
        adminUserId: admin.id,
        action,
        entityType: "CAMPAIGN",
        entityId: campaignId,
        details: {
            ...details,
            sessionId: admin.sessionId,
        },
        ipAddress: req.ip ?? null,
    });
}
// ======================================================
// CONSULTAS PÚBLICAS
// ======================================================
const listPublicCampaignsController = async (_req, res, next) => {
    try {
        const campaigns = await (0, campaigns_service_1.listPublicCampaigns)();
        return res.status(200).json({
            status: "ok",
            data: campaigns,
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.listPublicCampaignsController = listPublicCampaignsController;
const getPublicCampaignController = async (req, res, next) => {
    try {
        const slug = req.params.slug;
        if (typeof slug !== "string" || slug.trim().length === 0) {
            throw new campaigns_validation_1.CampaignValidationError("El identificador URL de la campaña no es válido.");
        }
        const campaign = await (0, campaigns_service_1.getPublicCampaign)(slug);
        return res.status(200).json({
            status: "ok",
            data: campaign,
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.getPublicCampaignController = getPublicCampaignController;
// ======================================================
// CONSULTAS ADMINISTRATIVAS
// ======================================================
const adminListCampaignsController = async (req, res, next) => {
    try {
        const admin = requireAuthenticatedAdmin(req, res);
        if (!admin)
            return;
        const campaigns = await (0, campaigns_service_1.listAdminCampaigns)();
        return res.status(200).json({
            status: "ok",
            data: campaigns,
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.adminListCampaignsController = adminListCampaignsController;
const adminGetCampaignController = async (req, res, next) => {
    try {
        const admin = requireAuthenticatedAdmin(req, res);
        if (!admin)
            return;
        const id = parseId(req.params.id);
        const campaign = await (0, campaigns_service_1.getAdminCampaign)(id);
        return res.status(200).json({
            status: "ok",
            data: campaign,
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.adminGetCampaignController = adminGetCampaignController;
// ======================================================
// CREACIÓN Y ACTUALIZACIÓN
// ======================================================
const createCampaignController = async (req, res, next) => {
    try {
        const admin = requireAuthenticatedAdmin(req, res);
        if (!admin)
            return;
        const campaign = await (0, campaigns_service_1.createCampaignService)(req.body);
        await auditCampaignMutation(req, admin, "CAMPAIGN_CREATED", campaign.id, {
            name: campaign.name,
            slug: campaign.slug,
            campaignType: campaign.campaignType,
        });
        return res.status(201).json({
            status: "ok",
            message: "Campaña creada correctamente.",
            data: campaign,
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.createCampaignController = createCampaignController;
const updateCampaignController = async (req, res, next) => {
    try {
        const admin = requireAuthenticatedAdmin(req, res);
        if (!admin)
            return;
        const id = parseId(req.params.id);
        const campaign = await (0, campaigns_service_1.updateCampaignService)(id, req.body);
        await auditCampaignMutation(req, admin, "CAMPAIGN_UPDATED", campaign.id, {
            updatedFields: Object.keys(req.body ?? {}),
        });
        return res.status(200).json({
            status: "ok",
            message: "Campaña actualizada correctamente.",
            data: campaign,
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.updateCampaignController = updateCampaignController;
// ======================================================
// PUBLICACIÓN
// ======================================================
const updateCampaignPublicationController = async (req, res, next) => {
    try {
        const admin = requireAuthenticatedAdmin(req, res);
        if (!admin)
            return;
        const id = parseId(req.params.id);
        const campaign = await (0, campaigns_service_1.updateCampaignPublicationService)(id, req.body);
        await auditCampaignMutation(req, admin, campaign.isPublished === 1
            ? "CAMPAIGN_PUBLISHED"
            : "CAMPAIGN_UNPUBLISHED", campaign.id, {
            isPublished: campaign.isPublished,
        });
        return res.status(200).json({
            status: "ok",
            message: campaign.isPublished === 1
                ? "Campaña publicada correctamente."
                : "Campaña despublicada correctamente.",
            data: campaign,
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.updateCampaignPublicationController = updateCampaignPublicationController;
// ======================================================
// ASOCIACIÓN DE PRODUCTOS
// ======================================================
const setCampaignProductsController = async (req, res, next) => {
    try {
        const admin = requireAuthenticatedAdmin(req, res);
        if (!admin)
            return;
        const id = parseId(req.params.id);
        const campaign = await (0, campaigns_service_1.setCampaignProductsService)(id, req.body);
        await auditCampaignMutation(req, admin, "CAMPAIGN_PRODUCTS_UPDATED", campaign.id, {
            productIds: campaign.products.map((product) => product.id),
        });
        return res.status(200).json({
            status: "ok",
            message: "Productos de la campaña actualizados correctamente.",
            data: campaign,
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.setCampaignProductsController = setCampaignProductsController;
//# sourceMappingURL=campaigns.controller.js.map