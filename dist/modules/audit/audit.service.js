"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.recordAuditEvent = recordAuditEvent;
const audit_repository_1 = require("./audit.repository");
/**
 * Registra un evento administrativo en la base de datos.
 *
 * Los errores se propagan al controlador para que puedan
 * gestionarse explícitamente. No se descartan silenciosamente.
 */
async function recordAuditEvent(entry) {
    await (0, audit_repository_1.createAuditLog)(entry);
}
//# sourceMappingURL=audit.service.js.map