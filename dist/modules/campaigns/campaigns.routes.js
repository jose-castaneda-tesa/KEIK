"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = __importDefault(require("../auth/auth.middleware"));
const campaigns_controller_1 = require("./campaigns.controller");
const router = (0, express_1.Router)();
// ======================================================
// CONSULTAS PÚBLICAS
// ======================================================
router.get("/", campaigns_controller_1.listPublicCampaignsController);
// ======================================================
// CONSULTAS ADMINISTRATIVAS
// ======================================================
router.get("/admin", auth_middleware_1.default, campaigns_controller_1.adminListCampaignsController);
router.get("/admin/:id", auth_middleware_1.default, campaigns_controller_1.adminGetCampaignController);
// ======================================================
// CREACIÓN Y ACTUALIZACIÓN
// ======================================================
router.post("/", auth_middleware_1.default, campaigns_controller_1.createCampaignController);
router.patch("/:id", auth_middleware_1.default, campaigns_controller_1.updateCampaignController);
// ======================================================
// PUBLICACIÓN Y DESPUBLICACIÓN
// ======================================================
router.patch("/:id/publication", auth_middleware_1.default, campaigns_controller_1.updateCampaignPublicationController);
// ======================================================
// ASOCIACIÓN DE PRODUCTOS
// ======================================================
router.put("/:id/products", auth_middleware_1.default, campaigns_controller_1.setCampaignProductsController);
// ======================================================
// DETALLE PÚBLICO
// ======================================================
// Debe permanecer después de las rutas administrativas.
router.get("/:slug", campaigns_controller_1.getPublicCampaignController);
exports.default = router;
//# sourceMappingURL=campaigns.routes.js.map