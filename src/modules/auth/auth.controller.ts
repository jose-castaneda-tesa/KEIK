
import type { RequestHandler } from "express";

import { env } from "../../config/env";
import { recordAuditEvent } from "../audit/audit.service";

import {
  authenticateAdmin,
  AuthenticationError,
  loginAdmin,
  logoutAdmin
} from "./auth.service";

import { validateLoginCredentials } from "./auth.validation";
import { isValidSessionToken } from "./session";

const cookieOptions = {
  httpOnly: true,
  secure: env.security.cookieSecure,
  sameSite: "strict" as const,
  path: "/api"
};

function getSessionToken(req: Parameters<RequestHandler>[0]): string | null {
  const cookieHeader = req.headers.cookie;

  if (!cookieHeader) {
    return null;
  }

  const prefix = `${env.security.sessionCookieName}=`;

  const cookie = cookieHeader
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(prefix));

  if (!cookie) {
    return null;
  }

  const token = cookie.slice(prefix.length);

  return isValidSessionToken(token) ? token : null;
}

export const loginController: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const validation = validateLoginCredentials(req.body);

    if (!validation.valid || !validation.data) {
      return res.status(400).json({
        status: "error",
        message: validation.error
      });
    }

    const result = await loginAdmin(validation.data);

    try {
      await recordAuditEvent({
        adminUserId: result.admin.id,
        action: "LOGIN_SUCCESS",
        entityType: "ADMIN",
        entityId: result.admin.id,
        ipAddress: req.ip ?? null
      });
    } catch (auditError) {
      try {
        await logoutAdmin(result.token);
      } catch (cleanupError) {
        console.error(
          "No fue posible revocar la sesión tras un fallo de auditoría:",
          cleanupError
        );
      }

      return next(auditError);
    }

    const maxAge =
      result.expiresAt.getTime() - Date.now();

    res.cookie(
      env.security.sessionCookieName,
      result.token,
      {
        ...cookieOptions,
        maxAge
      }
    );

    return res.status(200).json({
      status: "ok",
      message: "Autenticación correcta.",
      admin: result.admin
    });
  } catch (error) {
    if (error instanceof AuthenticationError) {
      try {
        await recordAuditEvent({
          adminUserId: null,
          action: "LOGIN_FAILED",
          entityType: "AUTH",
          ipAddress: req.ip ?? null
        });
      } catch (auditError) {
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

export const sessionController: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const token = getSessionToken(req);

    if (!token) {
      return res.status(401).json({
        status: "error",
        message: "Sesión no válida o expirada."
      });
    }

    const admin = await authenticateAdmin(token);

    if (!admin) {
      res.clearCookie(
        env.security.sessionCookieName,
        cookieOptions
      );

      return res.status(401).json({
        status: "error",
        message: "Sesión no válida o expirada."
      });
    }

    return res.status(200).json({
      status: "ok",
      admin
    });
  } catch (error) {
    return next(error);
  }
};

export const logoutController: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const token = getSessionToken(req);

    if (token) {
      const admin = await authenticateAdmin(token);

      await logoutAdmin(token);

      if (admin) {
        try {
          await recordAuditEvent({
            adminUserId: admin.id,
            action: "LOGOUT",
            entityType: "ADMIN",
            entityId: admin.id,
            ipAddress: req.ip ?? null
          });
        } catch (auditError) {
          res.clearCookie(
            env.security.sessionCookieName,
            cookieOptions
          );

          return next(auditError);
        }
      }
    }

    res.clearCookie(
      env.security.sessionCookieName,
      cookieOptions
    );

    return res.status(200).json({
      status: "ok",
      message: "Sesión cerrada correctamente."
    });
  } catch (error) {
    return next(error);
  }
};
