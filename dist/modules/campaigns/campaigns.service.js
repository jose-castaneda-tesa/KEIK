"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CampaignNotFoundError = void 0;
exports.listAdminCampaigns = listAdminCampaigns;
exports.listPublicCampaigns = listPublicCampaigns;
exports.getAdminCampaign = getAdminCampaign;
exports.getPublicCampaign = getPublicCampaign;
exports.createCampaignService = createCampaignService;
exports.updateCampaignService = updateCampaignService;
exports.updateCampaignPublicationService = updateCampaignPublicationService;
exports.setCampaignProductsService = setCampaignProductsService;
const catalog_service_1 = require("../catalog/catalog.service");
const campaigns_validation_1 = require("./campaigns.validation");
const campaigns_validation_2 = require("./campaigns.validation");
const campaigns_repository_1 = require("./campaigns.repository");
class CampaignNotFoundError extends Error {
    constructor(message) {
        super(message);
        this.name = "CampaignNotFoundError";
    }
}
exports.CampaignNotFoundError = CampaignNotFoundError;
async function getCampaignOrFail(id) {
    const campaign = await (0, campaigns_repository_1.findCampaignById)(id);
    if (!campaign) {
        throw new CampaignNotFoundError("La campaña solicitada no existe.");
    }
    return campaign;
}
async function listAdminCampaigns() {
    return (0, campaigns_repository_1.findAllCampaigns)();
}
async function listPublicCampaigns() {
    return (0, campaigns_repository_1.findPublishedCampaigns)();
}
async function getAdminCampaign(id) {
    const campaign = await getCampaignOrFail(id);
    const products = await (0, campaigns_repository_1.findCampaignProducts)(id);
    return {
        ...campaign,
        products,
    };
}
async function getPublicCampaign(slug) {
    const campaign = await (0, campaigns_repository_1.findCampaignBySlug)(slug);
    if (!campaign) {
        throw new CampaignNotFoundError("La campaña solicitada no existe o no está disponible.");
    }
    const products = await (0, campaigns_repository_1.findCampaignProducts)(campaign.id);
    return {
        ...campaign,
        products,
    };
}
async function createCampaignService(input) {
    const validatedInput = (0, campaigns_validation_2.validateCreateCampaign)(input);
    const campaignId = await (0, campaigns_repository_1.createCampaign)(validatedInput);
    return getCampaignOrFail(campaignId);
}
async function updateCampaignService(id, input) {
    const validatedInput = (0, campaigns_validation_2.validateUpdateCampaign)(input);
    const currentCampaign = await getCampaignOrFail(id);
    const effectiveStartsAt = validatedInput.startsAt !== undefined
        ? validatedInput.startsAt
        : currentCampaign.startsAt?.toISOString() ?? null;
    const effectiveEndsAt = validatedInput.endsAt !== undefined
        ? validatedInput.endsAt
        : currentCampaign.endsAt?.toISOString() ?? null;
    if (effectiveStartsAt !== null &&
        effectiveEndsAt !== null &&
        new Date(effectiveEndsAt).getTime() <=
            new Date(effectiveStartsAt).getTime()) {
        throw new campaigns_validation_1.CampaignValidationError("La fecha de finalización debe ser posterior a la fecha de inicio.");
    }
    await (0, campaigns_repository_1.updateCampaign)(id, validatedInput);
    return getCampaignOrFail(id);
}
async function updateCampaignPublicationService(id, input) {
    const validatedInput = (0, campaigns_validation_2.validateCampaignPublication)(input);
    await getCampaignOrFail(id);
    await (0, campaigns_repository_1.updateCampaignPublication)(id, validatedInput.isPublished);
    return getCampaignOrFail(id);
}
async function setCampaignProductsService(id, input) {
    const validatedInput = (0, campaigns_validation_2.validateCampaignProducts)(input);
    await getCampaignOrFail(id);
    try {
        await (0, campaigns_repository_1.replaceCampaignProducts)(id, validatedInput.products);
    }
    catch (error) {
        if (error instanceof campaigns_repository_1.CampaignProductNotFoundError) {
            throw new catalog_service_1.CatalogNotFoundError(error.message);
        }
        throw error;
    }
    return getAdminCampaign(id);
}
//# sourceMappingURL=campaigns.service.js.map