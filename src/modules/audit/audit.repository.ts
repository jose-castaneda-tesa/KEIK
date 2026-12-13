
import { ResultSetHeader } from "mysql2";

import pool from "../../config/database";

export interface AuditLogEntry {
  adminUserId: number | null;
  action: string;
  entityType: string;
  entityId?: number | null;
  details?: Record<string, unknown> | null;
  ipAddress?: string | null;
}

export async function createAuditLog(
  entry: AuditLogEntry
): Promise<void> {
  await pool.execute<ResultSetHeader>(
    `INSERT INTO audit_logs (
       admin_user_id,
       action,
       entity_type,
       entity_id,
       details_json,
       ip_address
     ) VALUES (?, ?, ?, ?, ?, ?)`,
    [
      entry.adminUserId,
      entry.action,
      entry.entityType,
      entry.entityId ?? null,
      entry.details ? JSON.stringify(entry.details) : null,
      entry.ipAddress ?? null
    ]
  );
}
