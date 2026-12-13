
import { Router } from "express";

import requireAdmin from "../auth/auth.middleware";

import {
  listCategoriesController,
  adminListCategoriesController,
  getCategoryController,
  createCategoryController,
  updateCategoryController,
  listProductsController,
  adminListProductsController,
  getProductController,
  createProductController,
  updateProductController,
  deleteProductController,
  listProductVariantsController,
  adminListProductVariantsController,
  createProductVariantController,
  updateProductVariantController,
  deactivateProductVariantController
} from "./catalog.controller";

const router = Router();

// ======================================================
// CATEGORÍAS
// ======================================================

// Consulta pública: únicamente categorías activas.
router.get(
  "/categories",
  listCategoriesController
);

// Consulta administrativa: incluye categorías inactivas.
router.get(
  "/admin/categories",
  requireAdmin,
  adminListCategoriesController
);

// Consulta individual.
router.get(
  "/categories/:id",
  getCategoryController
);

// Creación y actualización administrativa.
router.post(
  "/categories",
  requireAdmin,
  createCategoryController
);

router.patch(
  "/categories/:id",
  requireAdmin,
  updateCategoryController
);

// ======================================================
// PRODUCTOS
// ======================================================

// Consulta pública: únicamente productos disponibles.
router.get(
  "/products",
  listProductsController
);

// Consulta administrativa: incluye productos no disponibles.
router.get(
  "/admin/products",
  requireAdmin,
  adminListProductsController
);

// Consulta individual.
router.get(
  "/products/:id",
  getProductController
);

// Creación, actualización y eliminación lógica.
router.post(
  "/products",
  requireAdmin,
  createProductController
);

router.patch(
  "/products/:id",
  requireAdmin,
  updateProductController
);

router.delete(
  "/products/:id",
  requireAdmin,
  deleteProductController
);

// ======================================================
// VARIANTES DE PRODUCTOS
// ======================================================

// Consulta pública: únicamente variantes activas.
router.get(
  "/products/:id/variants",
  listProductVariantsController
);

// Consulta administrativa: incluye variantes inactivas.
router.get(
  "/admin/products/:id/variants",
  requireAdmin,
  adminListProductVariantsController
);

// Creación, actualización y desactivación.
router.post(
  "/products/:id/variants",
  requireAdmin,
  createProductVariantController
);

router.patch(
  "/products/:id/variants/:variantId",
  requireAdmin,
  updateProductVariantController
);

router.delete(
  "/products/:id/variants/:variantId",
  requireAdmin,
  deactivateProductVariantController
);

export default router;
