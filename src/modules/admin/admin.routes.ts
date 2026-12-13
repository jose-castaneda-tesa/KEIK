
import { Router, type RequestHandler } from "express";

import requireAdmin from "../auth/auth.middleware";
import { recordAuditEvent } from "../audit/audit.service";
import type { AuthenticatedAdmin } from "../auth/auth.types";

const router = Router();

// Devuelve exclusivamente los datos del administrador autenticado.
const currentAdminController: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const admin = (
      req as typeof req & { admin?: AuthenticatedAdmin }
    ).admin;

    if (!admin) {
      return res.status(401).json({
        status: "error",
        message: "Autenticación requerida."
      });
    }

    await recordAuditEvent({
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
  } catch (error) {
    return next(error);
  }
};

// Ruta privada: requiere una sesión administrativa válida.
router.get(
  "/me",
  requireAdmin,
  currentAdminController
);

export default router;
