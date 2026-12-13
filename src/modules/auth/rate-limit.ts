
import { rateLimit } from "express-rate-limit";
import { env } from "../../config/env";

export const loginRateLimiter = rateLimit({
  windowMs:
    env.security.loginRateLimitWindowMinutes * 60 * 1000,

  limit: env.security.loginRateLimitMax,

  standardHeaders: true,
  legacyHeaders: false,

  skipSuccessfulRequests: true,

  handler: (_req, res) => {
    return res.status(429).json({
      status: "error",
      message:
        "Demasiados intentos de acceso. Inténtalo nuevamente más tarde."
    });
  }
});
