
import {
  createAuditLog,
  type AuditLogEntry
} from "./audit.repository";

/**
 * Registra un evento administrativo en la base de datos.
 *
 * Los errores se propagan al controlador para que puedan
 * gestionarse explícitamente. No se descartan silenciosamente.
 */
export async function recordAuditEvent(
  entry: AuditLogEntry
): Promise<void> {
  await createAuditLog(entry);
}
