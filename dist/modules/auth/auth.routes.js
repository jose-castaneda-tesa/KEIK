"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("./auth.controller");
const rate_limit_1 = require("./rate-limit");
const router = (0, express_1.Router)();
// Inicio de sesión: limitado por dirección IP.
router.post("/login", rate_limit_1.loginRateLimiter, auth_controller_1.loginController);
// Comprobación de sesión administrativa.
router.get("/session", auth_controller_1.sessionController);
// Cierre de sesión.
router.post("/logout", auth_controller_1.logoutController);
exports.default = router;
//# sourceMappingURL=auth.routes.js.map