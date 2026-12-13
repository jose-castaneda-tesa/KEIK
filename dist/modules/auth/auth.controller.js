"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logoutController = exports.sessionController = exports.loginController = void 0;
const env_1 = require("../../config/env");
const audit_service_1 = require("../audit/audit.service");
const auth_service_1 = require("./auth.service");
const auth_validation_1 = require("./auth.validation");
const session_1 = require("./session");
const cookieOptions = {
    httpOnly: true,
    secure: env_1.env.security.cookieSecure,
    sameSite: "strict",
    path: "/api"
};
function getSessionToken(req) {
    const cookieHeader = req.headers.cookie;
    if (!cookieHeader) {
        return null;
    }
    const prefix = `${env_1.env.security.sessionCookieName}=`;
    const cookie = cookieHeader
        .split(";")
        .map((item) => item.trim())
        .find((item) => item.startsWith(prefix));
    if (!cookie) {
        return null;
    }
    const token = cookie.slice(prefix.length);
    return (0, session_1.isValidSessionToken)(token) ? token : null;
}
const loginController = async (req, res, next) => {
    try {
        const validation = (0, auth_validation_1.validateLoginCredentials)(req.body);
        if (!validation.valid || !validation.data) {
            return res.status(400).json({
                status: "error",
                message: validation.error
            });
        }
        const result = await (0, auth_service_1.loginAdmin)(validation.data);
        try {
            await (0, audit_service_1.recordAuditEvent)({
                adminUserId: result.admin.id,
                action: "LOGIN_SUCCESS",
                entityType: "ADMIN",
                entityId: result.admin.id,
                ipAddress: req.ip ?? null
            });
        }
        catch (auditError) {
            try {
                await (0, auth_service_1.logoutAdmin)(result.token);
            }
            catch (cleanupError) {
                console.error("No fue posible revocar la sesión tras un fallo de auditoría:", cleanupError);
            }
            return next(auditError);
        }
        const maxAge = result.expiresAt.getTime() - Date.now();
        res.cookie(env_1.env.security.sessionCookieName, result.token, {
            ...cookieOptions,
            maxAge
        });
        return res.status(200).json({
            status: "ok",
            message: "Autenticación correcta.",
            admin: result.admin
        });
    }
    catch (error) {
        if (error instanceof auth_service_1.AuthenticationError) {
            try {
                await (0, audit_service_1.recordAuditEvent)({
                    adminUserId: null,
                    action: "LOGIN_FAILED",
                    entityType: "AUTH",
                    ipAddress: req.ip ?? null
                });
            }
            catch (auditError) {
                return next(auditError);
            }
            return res.status(401).json({
                status: "error",
                message: "Usuario o contraseña incorrectos."
            });
        }
        return next(error);
    }
};
exports.loginController = loginController;
const sessionController = async (req, res, next) => {
    try {
        const token = getSessionToken(req);
        if (!token) {
            return res.status(401).json({
                status: "error",
                message: "Sesión no válida o expirada."
            });
        }
        const admin = await (0, auth_service_1.authenticateAdmin)(token);
        if (!admin) {
            res.clearCookie(env_1.env.security.sessionCookieName, cookieOptions);
            return res.status(401).json({
                status: "error",
                message: "Sesión no válida o expirada."
            });
        }
        return res.status(200).json({
            status: "ok",
            admin
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.sessionController = sessionController;
const logoutController = async (req, res, next) => {
    try {
        const token = getSessionToken(req);
        if (token) {
            const admin = await (0, auth_service_1.authenticateAdmin)(token);
            await (0, auth_service_1.logoutAdmin)(token);
            if (admin) {
                try {
                    await (0, audit_service_1.recordAuditEvent)({
                        adminUserId: admin.id,
                        action: "LOGOUT",
                        entityType: "ADMIN",
                        entityId: admin.id,
                        ipAddress: req.ip ?? null
                    });
                }
                catch (auditError) {
                    res.clearCookie(env_1.env.security.sessionCookieName, cookieOptions);
                    return next(auditError);
                }
            }
        }
        res.clearCookie(env_1.env.security.sessionCookieName, cookieOptions);
        return res.status(200).json({
            status: "ok",
            message: "Sesión cerrada correctamente."
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.logoutController = logoutController;
//# sourceMappingURL=auth.controller.js.map