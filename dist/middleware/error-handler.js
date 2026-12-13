"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const errorHandler = (error, _req, res, _next) => {
    console.error("API error:", error);
    if (res.headersSent) {
        return;
    }
    // JSON mal formado enviado por el cliente.
    if (typeof error === "object" &&
        error !== null &&
        "type" in error &&
        error.type === "entity.parse.failed") {
        return res.status(400).json({
            status: "error",
            message: "El cuerpo de la solicitud contiene JSON inválido."
        });
    }
    if (error instanceof Error) {
        if (error.name === "CatalogValidationError" ||
            error.name === "CampaignValidationError" ||
            error.name === "SchedulingValidationError") {
            return res.status(400).json({
                status: "error",
                message: error.message
            });
        }
        if (error.name === "CatalogNotFoundError" ||
            error.name === "CampaignNotFoundError") {
            return res.status(404).json({
                status: "error",
                message: error.message
            });
        }
        if ("code" in error &&
            error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                status: "error",
                message: "El registro ya existe o entra en conflicto con otro registro."
            });
        }
    }
    return res.status(500).json({
        status: "error",
        message: "Ha ocurrido un error interno del servidor."
    });
};
exports.default = errorHandler;
//# sourceMappingURL=error-handler.js.map