
import type { Request, RequestHandler } from "express";

import { env } from "../../config/env";
import { authenticateAdmin } from "./auth.service";
import { isValidSessionToken } from "./session";
import type { AuthenticatedAdmin } from "./auth.types";

interface AuthenticatedRequest extends Request {
  admin?: AuthenticatedAdmin;
}

function extractSessionToken(req: Request): string | null {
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

const requireAdmin: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const token = extractSessionToken(req);

    if (!token) {
      return res.status(401).json({
        status: "error",
        message: "Autenticación requerida."
      });
    }

    const admin = await authenticateAdmin(token);

    if (!admin) {
      return res.status(401).json({
        status: "error",
        message: "Sesión no válida o expirada."
      });
    }

    (req as AuthenticatedRequest).admin = admin;

    return next();
  } catch (error) {
    return next(error);
  }
};

export default requireAdmin;
