"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = __importDefault(require("../auth/auth.middleware"));
const audit_service_1 = require("../audit/audit.service");
const router = (0, express_1.Router)();
// Devuelve exclusivamente los datos del administrador autenticado.
const currentAdminController = async (req, res, next) => {
    try {
        const admin = req.admin;
        if (!admin) {
            return res.status(401).json({
                status: "error",
                message: "Autenticación requerida."
            });
        }
        await (0, audit_service_1.recordAuditEvent)({
            adminUserId: admin.id,
            action: "ADMIN_ACCESS",
            entityType: "ADMIN",
            entityId: admin.id,
            details: {
                sessionId: admin.sessionId,
                endpoint: "/api/admin/me"
            },
            ipAddress: req.ip ?? null
        });
        return res.status(200).json({
            status: "ok",
            admin: {
                id: admin.id,
                username: admin.username,
                sessionId: admin.sessionId
            }
        });
    }
    catch (error) {
        return next(error);
    }
};
// Ruta privada: requiere una sesión administrativa válida.
router.get("/me", auth_middleware_1.default, currentAdminController);
exports.default = router;
//# sourceMappingURL=admin.routes.js.map