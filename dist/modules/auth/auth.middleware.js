"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const env_1 = require("../../config/env");
const auth_service_1 = require("./auth.service");
const session_1 = require("./session");
function extractSessionToken(req) {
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
const requireAdmin = async (req, res, next) => {
    try {
        const token = extractSessionToken(req);
        if (!token) {
            return res.status(401).json({
                status: "error",
                message: "Autenticación requerida."
            });
        }
        const admin = await (0, auth_service_1.authenticateAdmin)(token);
        if (!admin) {
            return res.status(401).json({
                status: "error",
                message: "Sesión no válida o expirada."
            });
        }
        req.admin = admin;
        return next();
    }
    catch (error) {
        return next(error);
    }
};
exports.default = requireAdmin;
//# sourceMappingURL=auth.middleware.js.map