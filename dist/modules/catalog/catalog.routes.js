"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = __importDefault(require("../auth/auth.middleware"));
const catalog_controller_1 = require("./catalog.controller");
const router = (0, express_1.Router)();
// ======================================================
// CATEGORÍAS
// ======================================================
// Consulta pública: únicamente categorías activas.
router.get("/categories", catalog_controller_1.listCategoriesController);
// Consulta administrativa: incluye categorías inactivas.
router.get("/admin/categories", auth_middleware_1.default, catalog_controller_1.adminListCategoriesController);
// Consulta individual.
router.get("/categories/:id", catalog_controller_1.getCategoryController);
// Creación y actualización administrativa.
router.post("/categories", auth_middleware_1.default, catalog_controller_1.createCategoryController);
router.patch("/categories/:id", auth_middleware_1.default, catalog_controller_1.updateCategoryController);
// ======================================================
// PRODUCTOS
// ======================================================
// Consulta pública: únicamente productos disponibles.
router.get("/products", catalog_controller_1.listProductsController);
// Consulta administrativa: incluye productos no disponibles.
router.get("/admin/products", auth_middleware_1.default, catalog_controller_1.adminListProductsController);
// Consulta individual.
router.get("/products/:id", catalog_controller_1.getProductController);
// Creación, actualización y eliminación lógica.
router.post("/products", auth_middleware_1.default, catalog_controller_1.createProductController);
router.patch("/products/:id", auth_middleware_1.default, catalog_controller_1.updateProductController);
router.delete("/products/:id", auth_middleware_1.default, catalog_controller_1.deleteProductController);
// ======================================================
// VARIANTES DE PRODUCTOS
// ======================================================
// Consulta pública: únicamente variantes activas.
router.get("/products/:id/variants", catalog_controller_1.listProductVariantsController);
// Consulta administrativa: incluye variantes inactivas.
router.get("/admin/products/:id/variants", auth_middleware_1.default, catalog_controller_1.adminListProductVariantsController);
// Creación, actualización y desactivación.
router.post("/products/:id/variants", auth_middleware_1.default, catalog_controller_1.createProductVariantController);
router.patch("/products/:id/variants/:variantId", auth_middleware_1.default, catalog_controller_1.updateProductVariantController);
router.delete("/products/:id/variants/:variantId", auth_middleware_1.default, catalog_controller_1.deactivateProductVariantController);
exports.default = router;
//# sourceMappingURL=catalog.routes.js.map