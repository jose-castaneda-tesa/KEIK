import { Router } from "express";

import pool from "../config/database";
import authRoutes from "../modules/auth/auth.routes";
import adminRoutes from "../modules/admin/admin.routes";
import catalogRoutes from "../modules/catalog/catalog.routes";
import campaignsRoutes from "../modules/campaigns/campaigns.routes";
import schedulingRoutes from "../modules/scheduling/scheduling.routes";

const router = Router();

// Comprobación del estado de la API y MySQL.
router.get("/health", async (_req, res, next) => {
  try {
    await pool.query("SELECT 1");

    return res.status(200).json({
      status: "ok",
      service: "keik-backend",
      database: "connected"
    });
  } catch (error) {
    return next(error);
  }
});

// Rutas de autenticación administrativa.
router.use("/auth", authRoutes);

// Rutas privadas del panel administrativo.
router.use("/admin", adminRoutes);

// Rutas públicas y administrativas del catálogo.
router.use("/catalog", catalogRoutes);

// Rutas públicas y administrativas de campañas.
router.use("/campaigns", campaignsRoutes);

// Rutas públicas y administrativas de programación.
router.use("/scheduling", schedulingRoutes);

export default router;
