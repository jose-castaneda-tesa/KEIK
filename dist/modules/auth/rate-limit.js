"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginRateLimiter = void 0;
const express_rate_limit_1 = require("express-rate-limit");
const env_1 = require("../../config/env");
exports.loginRateLimiter = (0, express_rate_limit_1.rateLimit)({
    windowMs: env_1.env.security.loginRateLimitWindowMinutes * 60 * 1000,
    limit: env_1.env.security.loginRateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    handler: (_req, res) => {
        return res.status(429).json({
            status: "error",
            message: "Demasiados intentos de acceso. Inténtalo nuevamente más tarde."
        });
    }
});
//# sourceMappingURL=rate-limit.js.map