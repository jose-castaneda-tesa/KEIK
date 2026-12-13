
import { Router } from "express";

import requireAdmin from "../auth/auth.middleware";

import {
  listPublicCampaignsController,
  getPublicCampaignController,
  adminListCampaignsController,
  adminGetCampaignController,
  createCampaignController,
  updateCampaignController,
  updateCampaignPublicationController,
  setCampaignProductsController,
} from "./campaigns.controller";

const router = Router();

// ======================================================
// CONSULTAS PÚBLICAS
// ======================================================

router.get(
  "/",
  listPublicCampaignsController
);

// ======================================================
// CONSULTAS ADMINISTRATIVAS
// ======================================================

router.get(
  "/admin",
  requireAdmin,
  adminListCampaignsController
);

router.get(
  "/admin/:id",
  requireAdmin,
  adminGetCampaignController
);

// ======================================================
// CREACIÓN Y ACTUALIZACIÓN
// ======================================================

router.post(
  "/",
  requireAdmin,
  createCampaignController
);

router.patch(
  "/:id",
  requireAdmin,
  updateCampaignController
);

// ======================================================
// PUBLICACIÓN Y DESPUBLICACIÓN
// ======================================================

router.patch(
  "/:id/publication",
  requireAdmin,
  updateCampaignPublicationController
);

// ======================================================
// ASOCIACIÓN DE PRODUCTOS
// ======================================================

router.put(
  "/:id/products",
  requireAdmin,
  setCampaignProductsController
);

// ======================================================
// DETALLE PÚBLICO
// ======================================================

// Debe permanecer después de las rutas administrativas.
router.get(
  "/:slug",
  getPublicCampaignController
);

export default router;
