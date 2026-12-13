
import { Router } from "express";

import {
  loginController,
  logoutController,
  sessionController
} from "./auth.controller";

import { loginRateLimiter } from "./rate-limit";

const router = Router();

// Inicio de sesión: limitado por dirección IP.
router.post(
  "/login",
  loginRateLimiter,
  loginController
);

// Comprobación de sesión administrativa.
router.get(
  "/session",
  sessionController
);

// Cierre de sesión.
router.post(
  "/logout",
  logoutController
);

export default router;
