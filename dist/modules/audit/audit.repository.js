"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAuditLog = createAuditLog;
const database_1 = __importDefault(require("../../config/database"));
async function createAuditLog(entry) {
    await database_1.default.execute(`INSERT INTO audit_logs (
       admin_user_id,
       action,
       entity_type,
       entity_id,
       details_json,
       ip_address
     ) VALUES (?, ?, ?, ?, ?, ?)`, [
        entry.adminUserId,
        entry.action,
        entry.entityType,
        entry.entityId ?? null,
        entry.details ? JSON.stringify(entry.details) : null,
        entry.ipAddress ?? null
    ]);
}
//# sourceMappingURL=audit.repository.js.map