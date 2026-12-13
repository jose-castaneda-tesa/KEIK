"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deactivateProductVariantController = exports.updateProductVariantController = exports.createProductVariantController = exports.adminListProductVariantsController = exports.listProductVariantsController = exports.deleteProductController = exports.updateProductController = exports.createProductController = exports.getProductController = exports.adminListProductsController = exports.listProductsController = exports.updateCategoryController = exports.createCategoryController = exports.getCategoryController = exports.adminListCategoriesController = exports.listCategoriesController = void 0;
const audit_service_1 = require("../audit/audit.service");
const catalog_service_1 = require("./catalog.service");
const catalog_validation_1 = require("./catalog.validation");
function getAdmin(req) {
    return req.admin ?? null;
}
function parseId(value) {
    if (typeof value !== "string" ||
        !/^[1-9]\d*$/.test(value)) {
        throw new catalog_validation_1.CatalogValidationError("El identificador proporcionado no es válido.");
    }
    const id = Number(value);
    if (!Number.isSafeInteger(id)) {
        throw new catalog_validation_1.CatalogValidationError("El identificador proporcionado no es válido.");
    }
    return id;
}
function requireAuthenticatedAdmin(req, res) {
    const admin = getAdmin(req);
    if (!admin) {
        res.status(401).json({
            status: "error",
            message: "Autenticación requerida."
        });
        return null;
    }
    return admin;
}
async function auditCatalogMutation(req, admin, action, entityType, entityId, details = {}) {
    await (0, audit_service_1.recordAuditEvent)({
        adminUserId: admin.id,
        action,
        entityType,
        entityId,
        details: {
            ...details,
            sessionId: admin.sessionId
        },
        ipAddress: req.ip ?? null
    });
}
// ======================================================
// CATEGORÍAS
// ======================================================
// Consulta pública de categorías activas.
const listCategoriesController = async (_req, res, next) => {
    try {
        const categories = await (0, catalog_service_1.listCategories)(false);
        return res.status(200).json({
            status: "ok",
            data: categories
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.listCategoriesController = listCategoriesController;
// Consulta administrativa: incluye categorías inactivas.
const adminListCategoriesController = async (_req, res, next) => {
    try {
        const categories = await (0, catalog_service_1.listCategories)(true);
        return res.status(200).json({
            status: "ok",
            data: categories
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.adminListCategoriesController = adminListCategoriesController;
// Consulta administrativa de una categoría.
const getCategoryController = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        const category = await (0, catalog_service_1.getCategory)(id);
        if (category.isActive !== 1) {
            throw new catalog_service_1.CatalogNotFoundError("La categoría solicitada no existe.");
        }
        return res.status(200).json({
            status: "ok",
            data: category
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.getCategoryController = getCategoryController;
// Creación de categoría.
const createCategoryController = async (req, res, next) => {
    try {
        const admin = requireAuthenticatedAdmin(req, res);
        if (!admin)
            return;
        const category = await (0, catalog_service_1.createCategoryService)(req.body);
        await auditCatalogMutation(req, admin, "CATEGORY_CREATED", "CATEGORY", category.id, { name: category.name });
        return res.status(201).json({
            status: "ok",
            message: "Categoría creada correctamente.",
            data: category
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.createCategoryController = createCategoryController;
// Actualización de categoría.
const updateCategoryController = async (req, res, next) => {
    try {
        const admin = requireAuthenticatedAdmin(req, res);
        if (!admin)
            return;
        const id = parseId(req.params.id);
        const category = await (0, catalog_service_1.updateCategoryService)(id, req.body);
        await auditCatalogMutation(req, admin, "CATEGORY_UPDATED", "CATEGORY", category.id, { updatedFields: Object.keys(req.body ?? {}) });
        return res.status(200).json({
            status: "ok",
            message: "Categoría actualizada correctamente.",
            data: category
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.updateCategoryController = updateCategoryController;
// ======================================================
// PRODUCTOS
// ======================================================
// Consulta pública de productos disponibles.
const listProductsController = async (_req, res, next) => {
    try {
        const products = await (0, catalog_service_1.listProducts)(false);
        return res.status(200).json({
            status: "ok",
            data: products
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.listProductsController = listProductsController;
// Consulta administrativa: incluye productos no disponibles.
const adminListProductsController = async (_req, res, next) => {
    try {
        const products = await (0, catalog_service_1.listProducts)(true);
        return res.status(200).json({
            status: "ok",
            data: products
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.adminListProductsController = adminListProductsController;
// Consulta individual de producto.
const getProductController = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        const product = await (0, catalog_service_1.getProduct)(id);
        if (product.isAvailable !== 1) {
            throw new catalog_service_1.CatalogNotFoundError("El producto solicitado no existe.");
        }
        return res.status(200).json({
            status: "ok",
            data: product
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.getProductController = getProductController;
// Creación de producto.
const createProductController = async (req, res, next) => {
    try {
        const admin = requireAuthenticatedAdmin(req, res);
        if (!admin)
            return;
        const product = await (0, catalog_service_1.createProductService)(req.body);
        await auditCatalogMutation(req, admin, "PRODUCT_CREATED", "PRODUCT", product.id, {
            name: product.name,
            slug: product.slug
        });
        return res.status(201).json({
            status: "ok",
            message: "Producto creado correctamente.",
            data: product
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.createProductController = createProductController;
// Actualización de producto.
const updateProductController = async (req, res, next) => {
    try {
        const admin = requireAuthenticatedAdmin(req, res);
        if (!admin)
            return;
        const id = parseId(req.params.id);
        const product = await (0, catalog_service_1.updateProductService)(id, req.body);
        await auditCatalogMutation(req, admin, "PRODUCT_UPDATED", "PRODUCT", product.id, { updatedFields: Object.keys(req.body ?? {}) });
        return res.status(200).json({
            status: "ok",
            message: "Producto actualizado correctamente.",
            data: product
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.updateProductController = updateProductController;
// Eliminación lógica de producto.
const deleteProductController = async (req, res, next) => {
    try {
        const admin = requireAuthenticatedAdmin(req, res);
        if (!admin)
            return;
        const id = parseId(req.params.id);
        await (0, catalog_service_1.deleteProductService)(id);
        await auditCatalogMutation(req, admin, "PRODUCT_DELETED", "PRODUCT", id);
        return res.status(200).json({
            status: "ok",
            message: "Producto eliminado correctamente."
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.deleteProductController = deleteProductController;
// ======================================================
// VARIANTES
// ======================================================
// Consulta pública de variantes activas.
const listProductVariantsController = async (req, res, next) => {
    try {
        const productId = parseId(req.params.id);
        const product = await (0, catalog_service_1.getProduct)(productId);
        if (product.isAvailable !== 1) {
            throw new catalog_service_1.CatalogNotFoundError("El producto solicitado no existe.");
        }
        const variants = await (0, catalog_service_1.listProductVariants)(productId, false);
        return res.status(200).json({
            status: "ok",
            data: variants
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.listProductVariantsController = listProductVariantsController;
// Consulta administrativa: incluye variantes inactivas.
const adminListProductVariantsController = async (req, res, next) => {
    try {
        const productId = parseId(req.params.id);
        const variants = await (0, catalog_service_1.listProductVariants)(productId, true);
        return res.status(200).json({
            status: "ok",
            data: variants
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.adminListProductVariantsController = adminListProductVariantsController;
// Creación de variante.
const createProductVariantController = async (req, res, next) => {
    try {
        const admin = requireAuthenticatedAdmin(req, res);
        if (!admin)
            return;
        const productId = parseId(req.params.id);
        const variant = await (0, catalog_service_1.createProductVariantService)(productId, req.body);
        await auditCatalogMutation(req, admin, "PRODUCT_VARIANT_CREATED", "PRODUCT_VARIANT", variant.id, {
            productId,
            name: variant.name
        });
        return res.status(201).json({
            status: "ok",
            message: "Variante creada correctamente.",
            data: variant
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.createProductVariantController = createProductVariantController;
// Actualización de variante.
const updateProductVariantController = async (req, res, next) => {
    try {
        const admin = requireAuthenticatedAdmin(req, res);
        if (!admin)
            return;
        const productId = parseId(req.params.id);
        const variantId = parseId(req.params.variantId);
        const variant = await (0, catalog_service_1.updateProductVariantService)(productId, variantId, req.body);
        await auditCatalogMutation(req, admin, "PRODUCT_VARIANT_UPDATED", "PRODUCT_VARIANT", variant.id, {
            productId,
            updatedFields: Object.keys(req.body ?? {})
        });
        return res.status(200).json({
            status: "ok",
            message: "Variante actualizada correctamente.",
            data: variant
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.updateProductVariantController = updateProductVariantController;
// Desactivación lógica de variante.
const deactivateProductVariantController = async (req, res, next) => {
    try {
        const admin = requireAuthenticatedAdmin(req, res);
        if (!admin)
            return;
        const productId = parseId(req.params.id);
        const variantId = parseId(req.params.variantId);
        // Consultar el estado previo de la variante.
        const currentVariant = await (0, catalog_service_1.getProductVariant)(productId, variantId);
        // Ejecutar la desactivación.
        const variant = await (0, catalog_service_1.deactivateProductVariantService)(productId, variantId);
        // Registrar auditoría únicamente si hubo un cambio real.
        if (currentVariant.isActive === 1 && variant.isActive === 0) {
            await auditCatalogMutation(req, admin, "PRODUCT_VARIANT_DEACTIVATED", "PRODUCT_VARIANT", variant.id, { productId });
        }
        return res.status(200).json({
            status: "ok",
            message: "Variante desactivada correctamente.",
            data: variant
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.deactivateProductVariantController = deactivateProductVariantController;
//# sourceMappingURL=catalog.controller.js.map