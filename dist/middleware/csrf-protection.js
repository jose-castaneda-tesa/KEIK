"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const env_1 = require("../config/env");
// La API requiere un origen autorizado incluso en desarrollo.
const configuredOrigin = env_1.env.corsOrigin.trim();
if (!configuredOrigin) {
    throw new Error("Falta configurar CORS_ORIGIN para iniciar la API.");
}
let allowedOrigin;
try {
    allowedOrigin = new URL(configuredOrigin).origin;
}
catch {
    throw new Error("CORS_ORIGIN debe ser una URL válida para iniciar la API.");
}
const safeMethods = new Set([
    "GET",
    "HEAD",
    "OPTIONS"
]);
const csrfProtection = (req, res, next) => {
    if (safeMethods.has(req.method)) {
        return next();
    }
    const origin = req.get("Origin");
    if (!origin) {
        return res.status(403).json({
            status: "error",
            message: "Solicitud de origen no autorizado."
        });
    }
    let requestOrigin;
    try {
        requestOrigin = new URL(origin).origin;
    }
    catch {
        return res.status(403).json({
            status: "error",
            message: "Solicitud de origen no autorizado."
        });
    }
    if (requestOrigin !== allowedOrigin) {
        return res.status(403).json({
            status: "error",
            message: "Solicitud de origen no autorizado."
        });
    }
    const fetchSite = req.get("Sec-Fetch-Site");
    if (fetchSite === "cross-site") {
        return res.status(403).json({
            status: "error",
            message: "Solicitud de origen no autorizado."
        });
    }
    return next();
};
exports.default = csrfProtection;
//# sourceMappingURL=csrf-protection.js.map