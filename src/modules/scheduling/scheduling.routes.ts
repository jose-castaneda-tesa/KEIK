import { Router } from "express";

import requireAdmin from "../auth/auth.middleware";

import {
  getAvailabilityController,
  getScheduleSettingsController
} from "./scheduling.controller";

const router = Router();

// Consulta pública de disponibilidad por fecha.
router.get(
  "/availability/:date",
  getAvailabilityController
);

// Consulta administrativa de la configuración.
router.get(
  "/admin/settings",
  requireAdmin,
  getScheduleSettingsController
);

export default router;
