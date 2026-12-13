"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CampaignValidationError = void 0;
exports.validateCreateCampaign = validateCreateCampaign;
exports.validateUpdateCampaign = validateUpdateCampaign;
exports.validateCampaignPublication = validateCampaignPublication;
exports.validateCampaignProducts = validateCampaignProducts;
class CampaignValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = "CampaignValidationError";
    }
}
exports.CampaignValidationError = CampaignValidationError;
function requireObject(value) {
    if (typeof value !== "object" ||
        value === null ||
        Array.isArray(value)) {
        throw new CampaignValidationError("El cuerpo de la solicitud debe ser un objeto.");
    }
    return value;
}
function requireString(value, field, maxLength, allowEmpty = false) {
    if (typeof value !== "string") {
        throw new CampaignValidationError(`El campo ${field} debe ser texto.`);
    }
    const normalized = value.trim();
    if ((!allowEmpty && normalized.length === 0) || normalized.length > maxLength) {
        throw new CampaignValidationError(`El campo ${field} debe tener ${allowEmpty ? "como máximo" : "entre 1 y"} ${maxLength} caracteres.`);
    }
    return normalized;
}
function requireNullableString(value, field, maxLength) {
    if (value === null)
        return null;
    return requireString(value, field, maxLength, true);
}
function requireCampaignType(value) {
    if (value !== "promotion" && value !== "season") {
        throw new CampaignValidationError("El tipo de campaña debe ser promotion o season.");
    }
    return value;
}
function requirePublicationStatus(value) {
    if (value !== 0 && value !== 1) {
        throw new CampaignValidationError("El estado de publicación debe ser 0 o 1.");
    }
    return value;
}
function requireDate(value, field) {
    if (value === null)
        return null;
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new CampaignValidationError(`El campo ${field} debe ser una fecha ISO válida o null.`);
    }
    const normalized = value.trim();
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) {
        throw new CampaignValidationError(`El campo ${field} contiene una fecha inválida.`);
    }
    return normalized;
}
function validateDateRange(startsAt, endsAt) {
    if (startsAt == null || endsAt == null)
        return;
    if (new Date(endsAt).getTime() <= new Date(startsAt).getTime()) {
        throw new CampaignValidationError("La fecha de finalización debe ser posterior a la fecha de inicio.");
    }
}
function validateCreateCampaign(value) {
    const body = requireObject(value);
    const startsAt = body.startsAt === undefined
        ? undefined
        : requireDate(body.startsAt, "startsAt");
    const endsAt = body.endsAt === undefined
        ? undefined
        : requireDate(body.endsAt, "endsAt");
    validateDateRange(startsAt, endsAt);
    return {
        name: requireString(body.name, "name", 180),
        slug: requireString(body.slug, "slug", 200),
        description: body.description === undefined
            ? undefined
            : requireNullableString(body.description, "description", 10000),
        campaignType: requireCampaignType(body.campaignType),
        startsAt,
        endsAt,
        isPublished: body.isPublished === undefined
            ? 0
            : requirePublicationStatus(body.isPublished),
    };
}
function validateUpdateCampaign(value) {
    const body = requireObject(value);
    const result = {};
    if (body.name !== undefined) {
        result.name = requireString(body.name, "name", 180);
    }
    if (body.slug !== undefined) {
        result.slug = requireString(body.slug, "slug", 200);
    }
    if (body.description !== undefined) {
        result.description = requireNullableString(body.description, "description", 10000);
    }
    if (body.campaignType !== undefined) {
        result.campaignType = requireCampaignType(body.campaignType);
    }
    if (body.startsAt !== undefined) {
        result.startsAt = requireDate(body.startsAt, "startsAt");
    }
    if (body.endsAt !== undefined) {
        result.endsAt = requireDate(body.endsAt, "endsAt");
    }
    if (body.isPublished !== undefined) {
        result.isPublished = requirePublicationStatus(body.isPublished);
    }
    if (Object.keys(result).length === 0) {
        throw new CampaignValidationError("Debe proporcionar al menos un campo para actualizar.");
    }
    return result;
}
function validateCampaignPublication(value) {
    const body = requireObject(value);
    return {
        isPublished: requirePublicationStatus(body.isPublished),
    };
}
function validateCampaignProducts(value) {
    const body = requireObject(value);
    if (!Array.isArray(body.products)) {
        throw new CampaignValidationError("El campo products debe ser una lista.");
    }
    const products = body.products.map((item, index) => {
        const product = requireObject(item);
        if (typeof product.productId !== "number" ||
            !Number.isSafeInteger(product.productId) ||
            product.productId <= 0) {
            throw new CampaignValidationError(`El identificador del producto en la posición ${index} no es válido.`);
        }
        const sortOrder = product.sortOrder === undefined ? index : product.sortOrder;
        if (typeof sortOrder !== "number" ||
            !Number.isSafeInteger(sortOrder) ||
            sortOrder < 0) {
            throw new CampaignValidationError(`El orden del producto en la posición ${index} no es válido.`);
        }
        return {
            productId: product.productId,
            sortOrder,
        };
    });
    const ids = products.map((product) => product.productId);
    if (new Set(ids).size !== ids.length) {
        throw new CampaignValidationError("No se permiten productos duplicados en una campaña.");
    }
    return { products };
}
//# sourceMappingURL=campaigns.validation.js.map