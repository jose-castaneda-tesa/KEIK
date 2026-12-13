"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CatalogValidationError = void 0;
exports.validateCreateCategory = validateCreateCategory;
exports.validateUpdateCategory = validateUpdateCategory;
exports.validateCreateProduct = validateCreateProduct;
exports.validateUpdateProduct = validateUpdateProduct;
exports.validateCreateProductVariant = validateCreateProductVariant;
exports.validateUpdateProductVariant = validateUpdateProductVariant;
class CatalogValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = "CatalogValidationError";
    }
}
exports.CatalogValidationError = CatalogValidationError;
function isObject(value) {
    return (typeof value === "object" &&
        value !== null &&
        !Array.isArray(value));
}
function requireObject(value) {
    if (!isObject(value)) {
        throw new CatalogValidationError("El cuerpo de la solicitud no es válido.");
    }
    return value;
}
function requireString(value, field, maxLength, allowEmpty = false) {
    if (typeof value !== "string") {
        throw new CatalogValidationError(`${field} debe ser un texto.`);
    }
    const normalized = value.trim();
    if ((!allowEmpty && normalized.length === 0) || normalized.length > maxLength) {
        throw new CatalogValidationError(`${field} no cumple la longitud permitida.`);
    }
    return normalized;
}
function optionalString(value, field, maxLength) {
    if (value === undefined)
        return undefined;
    if (value === null)
        return null;
    return requireString(value, field, maxLength, true);
}
function requirePositiveInteger(value, field) {
    if (typeof value !== "number" ||
        !Number.isSafeInteger(value) ||
        value <= 0) {
        throw new CatalogValidationError(`${field} debe ser un entero mayor que cero.`);
    }
    return value;
}
function optionalPositiveInteger(value, field) {
    if (value === undefined)
        return undefined;
    if (value === null)
        return null;
    return requirePositiveInteger(value, field);
}
function requireNonNegativeInteger(value, field) {
    if (typeof value !== "number" ||
        !Number.isSafeInteger(value) ||
        value < 0) {
        throw new CatalogValidationError(`${field} debe ser un entero igual o mayor que cero.`);
    }
    return value;
}
function requireStatus(value, field) {
    if (value !== 0 && value !== 1) {
        throw new CatalogValidationError(`${field} solo admite los valores 0 o 1.`);
    }
    return value;
}
function validateQuantityRules(minQuantity, maxQuantity, quantityStep) {
    if (maxQuantity !== undefined && maxQuantity !== null) {
        if (minQuantity !== undefined &&
            maxQuantity < minQuantity) {
            throw new CatalogValidationError("La cantidad máxima no puede ser inferior a la cantidad mínima.");
        }
    }
    if (quantityStep !== undefined && quantityStep <= 0) {
        throw new CatalogValidationError("El incremento de cantidad debe ser mayor que cero.");
    }
}
function validateReferencePrice(value) {
    if (value === undefined || value === null)
        return value;
    if (typeof value !== "string" ||
        !/^\d{1,10}(\.\d{1,2})?$/.test(value)) {
        throw new CatalogValidationError("El precio de referencia debe ser un decimal positivo válido.");
    }
    return value;
}
function validateCreateCategory(input) {
    const data = requireObject(input);
    const name = requireString(data.name, "El nombre", 120);
    const description = optionalString(data.description, "La descripción", 500);
    const isActive = data.isActive === undefined
        ? undefined
        : requireStatus(data.isActive, "El estado");
    const sortOrder = data.sortOrder === undefined
        ? undefined
        : requireNonNegativeInteger(data.sortOrder, "El orden");
    return {
        name,
        ...(description !== undefined && { description }),
        ...(isActive !== undefined && { isActive }),
        ...(sortOrder !== undefined && { sortOrder }),
    };
}
function validateUpdateCategory(input) {
    const data = requireObject(input);
    const result = {};
    if (data.name !== undefined) {
        result.name = requireString(data.name, "El nombre", 120);
    }
    if (data.description !== undefined) {
        result.description = optionalString(data.description, "La descripción", 500) ?? null;
    }
    if (data.isActive !== undefined) {
        result.isActive = requireStatus(data.isActive, "El estado");
    }
    if (data.sortOrder !== undefined) {
        result.sortOrder = requireNonNegativeInteger(data.sortOrder, "El orden");
    }
    if (Object.keys(result).length === 0) {
        throw new CatalogValidationError("Debe proporcionar al menos un campo para actualizar.");
    }
    return result;
}
function validateCreateProduct(input) {
    const data = requireObject(input);
    const minQuantity = requirePositiveInteger(data.minQuantity, "La cantidad mínima");
    const maxQuantity = optionalPositiveInteger(data.maxQuantity, "La cantidad máxima");
    const quantityStep = data.quantityStep === undefined
        ? 1
        : requirePositiveInteger(data.quantityStep, "El incremento");
    validateQuantityRules(minQuantity, maxQuantity, quantityStep);
    const categoryId = optionalPositiveInteger(data.categoryId, "La categoría");
    const isAvailable = data.isAvailable === undefined
        ? undefined
        : requireStatus(data.isAvailable, "La disponibilidad");
    const referencePrice = validateReferencePrice(data.referencePrice);
    return {
        ...(categoryId !== undefined && { categoryId }),
        name: requireString(data.name, "El nombre", 180),
        slug: requireString(data.slug, "El slug", 200),
        description: optionalString(data.description, "La descripción", 5000),
        productType: requireString(data.productType, "El tipo de producto", 30),
        ...(referencePrice !== undefined && { referencePrice }),
        minQuantity,
        ...(maxQuantity !== undefined && { maxQuantity }),
        quantityStep,
        ...(isAvailable !== undefined && { isAvailable }),
    };
}
function validateUpdateProduct(input) {
    const data = requireObject(input);
    const result = {};
    if (data.categoryId !== undefined) {
        result.categoryId = optionalPositiveInteger(data.categoryId, "La categoría") ?? null;
    }
    if (data.name !== undefined) {
        result.name = requireString(data.name, "El nombre", 180);
    }
    if (data.slug !== undefined) {
        result.slug = requireString(data.slug, "El slug", 200);
    }
    if (data.description !== undefined) {
        result.description = optionalString(data.description, "La descripción", 5000) ?? null;
    }
    if (data.productType !== undefined) {
        result.productType = requireString(data.productType, "El tipo de producto", 30);
    }
    if (data.referencePrice !== undefined) {
        result.referencePrice = validateReferencePrice(data.referencePrice) ?? null;
    }
    if (data.minQuantity !== undefined) {
        result.minQuantity = requirePositiveInteger(data.minQuantity, "La cantidad mínima");
    }
    if (data.maxQuantity !== undefined) {
        result.maxQuantity = optionalPositiveInteger(data.maxQuantity, "La cantidad máxima") ?? null;
    }
    if (data.quantityStep !== undefined) {
        result.quantityStep = requirePositiveInteger(data.quantityStep, "El incremento");
    }
    if (data.isAvailable !== undefined) {
        result.isAvailable = requireStatus(data.isAvailable, "La disponibilidad");
    }
    validateQuantityRules(result.minQuantity, result.maxQuantity, result.quantityStep);
    if (Object.keys(result).length === 0) {
        throw new CatalogValidationError("Debe proporcionar al menos un campo para actualizar.");
    }
    return result;
}
function validateCreateProductVariant(input) {
    const data = requireObject(input);
    const minQuantity = requirePositiveInteger(data.minQuantity, "La cantidad mínima");
    const maxQuantity = optionalPositiveInteger(data.maxQuantity, "La cantidad máxima");
    const quantityStep = data.quantityStep === undefined
        ? 1
        : requirePositiveInteger(data.quantityStep, "El incremento");
    validateQuantityRules(minQuantity, maxQuantity, quantityStep);
    const isActive = data.isActive === undefined
        ? undefined
        : requireStatus(data.isActive, "El estado");
    const sortOrder = data.sortOrder === undefined
        ? undefined
        : requireNonNegativeInteger(data.sortOrder, "El orden");
    return {
        name: requireString(data.name, "El nombre", 100),
        description: optionalString(data.description, "La descripción", 500),
        unit: requireString(data.unit, "La unidad", 40),
        minQuantity,
        ...(maxQuantity !== undefined && { maxQuantity }),
        quantityStep,
        ...(isActive !== undefined && { isActive }),
        ...(sortOrder !== undefined && { sortOrder }),
    };
}
function validateUpdateProductVariant(input) {
    const data = requireObject(input);
    const result = {};
    if (data.name !== undefined) {
        result.name = requireString(data.name, "El nombre", 100);
    }
    if (data.description !== undefined) {
        result.description = optionalString(data.description, "La descripción", 500) ?? null;
    }
    if (data.unit !== undefined) {
        result.unit = requireString(data.unit, "La unidad", 40);
    }
    if (data.minQuantity !== undefined) {
        result.minQuantity = requirePositiveInteger(data.minQuantity, "La cantidad mínima");
    }
    if (data.maxQuantity !== undefined) {
        result.maxQuantity = optionalPositiveInteger(data.maxQuantity, "La cantidad máxima") ?? null;
    }
    if (data.quantityStep !== undefined) {
        result.quantityStep = requirePositiveInteger(data.quantityStep, "El incremento");
    }
    if (data.isActive !== undefined) {
        result.isActive = requireStatus(data.isActive, "El estado");
    }
    if (data.sortOrder !== undefined) {
        result.sortOrder = requireNonNegativeInteger(data.sortOrder, "El orden");
    }
    validateQuantityRules(result.minQuantity, result.maxQuantity, result.quantityStep);
    if (Object.keys(result).length === 0) {
        throw new CatalogValidationError("Debe proporcionar al menos un campo para actualizar.");
    }
    return result;
}
//# sourceMappingURL=catalog.validation.js.map