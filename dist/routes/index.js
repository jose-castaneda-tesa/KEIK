"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = __importDefault(require("../config/database"));
const auth_routes_1 = __importDefault(require("../modules/auth/auth.routes"));
const admin_routes_1 = __importDefault(require("../modules/admin/admin.routes"));
const catalog_routes_1 = __importDefault(require("../modules/catalog/catalog.routes"));
const campaigns_routes_1 = __importDefault(require("../modules/campaigns/campaigns.routes"));
const scheduling_routes_1 = __importDefault(require("../modules/scheduling/scheduling.routes"));
const router = (0, express_1.Router)();
// Comprobación del estado de la API y MySQL.
router.get("/health", async (_req, res, next) => {
    try {
        await database_1.default.query("SELECT 1");
        return res.status(200).json({
            status: "ok",
            service: "keik-backend",
            database: "connected"
        });
    }
    catch (error) {
        return next(error);
    }
});
// Rutas de autenticación administrativa.
router.use("/auth", auth_routes_1.default);
// Rutas privadas del panel administrativo.
router.use("/admin", admin_routes_1.default);
// Rutas públicas y administrativas del catálogo.
router.use("/catalog", catalog_routes_1.default);
// Rutas públicas y administrativas de campañas.
router.use("/campaigns", campaigns_routes_1.default);
// Rutas públicas y administrativas de programación.
router.use("/scheduling", scheduling_routes_1.default);
exports.default = router;
//# sourceMappingURL=index.js.map