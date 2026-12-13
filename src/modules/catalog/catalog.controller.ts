
import type { RequestHandler } from "express";

import type { AuthenticatedAdmin } from "../auth/auth.types";
import { recordAuditEvent } from "../audit/audit.service";

import {
  listCategories,
  getCategory,
  createCategoryService,
  updateCategoryService,
  listProducts,
  getProduct,
  createProductService,
  updateProductService,
  deleteProductService,
  listProductVariants,
  getProductVariant,
  createProductVariantService,
  updateProductVariantService,
  CatalogNotFoundError,
  deactivateProductVariantService
} from "./catalog.service";

import { CatalogValidationError } from "./catalog.validation";

function getAdmin(
  req: Parameters<RequestHandler>[0]
): AuthenticatedAdmin | null {
  return (
    req as typeof req & { admin?: AuthenticatedAdmin }
  ).admin ?? null;
}

function parseId(
  value: string | string[] | undefined
): number {
  if (
    typeof value !== "string" ||
    !/^[1-9]\d*$/.test(value)
  ) {
    throw new CatalogValidationError(
      "El identificador proporcionado no es válido."
    );
  }

  const id = Number(value);

  if (!Number.isSafeInteger(id)) {
    throw new CatalogValidationError(
      "El identificador proporcionado no es válido."
    );
  }

  return id;
}

function requireAuthenticatedAdmin(
  req: Parameters<RequestHandler>[0],
  res: Parameters<RequestHandler>[1]
): AuthenticatedAdmin | null {
  const admin = getAdmin(req);

  if (!admin) {
    res.status(401).json({
      status: "error",
      message: "Autenticación requerida."
    });

    return null;
  }

  return admin;
}

async function auditCatalogMutation(
  req: Parameters<RequestHandler>[0],
  admin: AuthenticatedAdmin,
  action: string,
  entityType: string,
  entityId: number,
  details: Record<string, unknown> = {}
): Promise<void> {
  await recordAuditEvent({
    adminUserId: admin.id,
    action,
    entityType,
    entityId,
    details: {
      ...details,
      sessionId: admin.sessionId
    },
    ipAddress: req.ip ?? null
  });
}

// ======================================================
// CATEGORÍAS
// ======================================================

// Consulta pública de categorías activas.
export const listCategoriesController: RequestHandler =
  async (_req, res, next) => {
    try {
      const categories = await listCategories(false);

      return res.status(200).json({
        status: "ok",
        data: categories
      });
    } catch (error) {
      return next(error);
    }
  };

// Consulta administrativa: incluye categorías inactivas.
export const adminListCategoriesController: RequestHandler =
  async (_req, res, next) => {
    try {
      const categories = await listCategories(true);

      return res.status(200).json({
        status: "ok",
        data: categories
      });
    } catch (error) {
      return next(error);
    }
  };

// Consulta administrativa de una categoría.
export const getCategoryController: RequestHandler =
  async (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      const category = await getCategory(id);

      if (category.isActive !== 1) {
  throw new CatalogNotFoundError("La categoría solicitada no existe.");
}

      return res.status(200).json({
        status: "ok",
        data: category
      });
    } catch (error) {
      return next(error);
    }
  };

// Creación de categoría.
export const createCategoryController: RequestHandler =
  async (req, res, next) => {
    try {
      const admin = requireAuthenticatedAdmin(req, res);

      if (!admin) return;

      const category = await createCategoryService(req.body);

      await auditCatalogMutation(
        req,
        admin,
        "CATEGORY_CREATED",
        "CATEGORY",
        category.id,
        { name: category.name }
      );

      return res.status(201).json({
        status: "ok",
        message: "Categoría creada correctamente.",
        data: category
      });
    } catch (error) {
      return next(error);
    }
  };

// Actualización de categoría.
export const updateCategoryController: RequestHandler =
  async (req, res, next) => {
    try {
      const admin = requireAuthenticatedAdmin(req, res);

      if (!admin) return;

      const id = parseId(req.params.id);
      const category = await updateCategoryService(id, req.body);

      await auditCatalogMutation(
        req,
        admin,
        "CATEGORY_UPDATED",
        "CATEGORY",
        category.id,
        { updatedFields: Object.keys(req.body ?? {}) }
      );

      return res.status(200).json({
        status: "ok",
        message: "Categoría actualizada correctamente.",
        data: category
      });
    } catch (error) {
      return next(error);
    }
  };

// ======================================================
// PRODUCTOS
// ======================================================

// Consulta pública de productos disponibles.
export const listProductsController: RequestHandler =
  async (_req, res, next) => {
    try {
      const products = await listProducts(false);

      return res.status(200).json({
        status: "ok",
        data: products
      });
    } catch (error) {
      return next(error);
    }
  };

// Consulta administrativa: incluye productos no disponibles.
export const adminListProductsController: RequestHandler =
  async (_req, res, next) => {
    try {
      const products = await listProducts(true);

      return res.status(200).json({
        status: "ok",
        data: products
      });
    } catch (error) {
      return next(error);
    }
  };

// Consulta individual de producto.
export const getProductController: RequestHandler =
  async (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      const product = await getProduct(id);

      if (product.isAvailable !== 1) {
  throw new CatalogNotFoundError("El producto solicitado no existe.");
}

      return res.status(200).json({
        status: "ok",
        data: product
      });
    } catch (error) {
      return next(error);
    }
  };

// Creación de producto.
export const createProductController: RequestHandler =
  async (req, res, next) => {
    try {
      const admin = requireAuthenticatedAdmin(req, res);

      if (!admin) return;

      const product = await createProductService(req.body);

      await auditCatalogMutation(
        req,
        admin,
        "PRODUCT_CREATED",
        "PRODUCT",
        product.id,
        {
          name: product.name,
          slug: product.slug
        }
      );

      return res.status(201).json({
        status: "ok",
        message: "Producto creado correctamente.",
        data: product
      });
    } catch (error) {
      return next(error);
    }
  };

// Actualización de producto.
export const updateProductController: RequestHandler =
  async (req, res, next) => {
    try {
      const admin = requireAuthenticatedAdmin(req, res);

      if (!admin) return;

      const id = parseId(req.params.id);
      const product = await updateProductService(id, req.body);

      await auditCatalogMutation(
        req,
        admin,
        "PRODUCT_UPDATED",
        "PRODUCT",
        product.id,
        { updatedFields: Object.keys(req.body ?? {}) }
      );

      return res.status(200).json({
        status: "ok",
        message: "Producto actualizado correctamente.",
        data: product
      });
    } catch (error) {
      return next(error);
    }
  };

// Eliminación lógica de producto.
export const deleteProductController: RequestHandler =
  async (req, res, next) => {
    try {
      const admin = requireAuthenticatedAdmin(req, res);

      if (!admin) return;

      const id = parseId(req.params.id);

      await deleteProductService(id);

      await auditCatalogMutation(
        req,
        admin,
        "PRODUCT_DELETED",
        "PRODUCT",
        id
      );

      return res.status(200).json({
        status: "ok",
        message: "Producto eliminado correctamente."
      });
    } catch (error) {
      return next(error);
    }
  };

// ======================================================
// VARIANTES
// ======================================================

// Consulta pública de variantes activas.
export const listProductVariantsController: RequestHandler =
  async (req, res, next) => {
    try {
      const productId = parseId(req.params.id);
      const product = await getProduct(productId);

      if (product.isAvailable !== 1) {
        throw new CatalogNotFoundError("El producto solicitado no existe.");
      }

      const variants = await listProductVariants(
        productId,
        false
      );

      return res.status(200).json({
        status: "ok",
        data: variants
      });
    } catch (error) {
      return next(error);
    }
  };

// Consulta administrativa: incluye variantes inactivas.
export const adminListProductVariantsController: RequestHandler =
  async (req, res, next) => {
    try {
      const productId = parseId(req.params.id);
      const variants = await listProductVariants(
        productId,
        true
      );

      return res.status(200).json({
        status: "ok",
        data: variants
      });
    } catch (error) {
      return next(error);
    }
  };

// Creación de variante.
export const createProductVariantController: RequestHandler =
  async (req, res, next) => {
    try {
      const admin = requireAuthenticatedAdmin(req, res);

      if (!admin) return;

      const productId = parseId(req.params.id);

      const variant = await createProductVariantService(
        productId,
        req.body
      );

      await auditCatalogMutation(
        req,
        admin,
        "PRODUCT_VARIANT_CREATED",
        "PRODUCT_VARIANT",
        variant.id,
        {
          productId,
          name: variant.name
        }
      );

      return res.status(201).json({
        status: "ok",
        message: "Variante creada correctamente.",
        data: variant
      });
    } catch (error) {
      return next(error);
    }
  };

// Actualización de variante.
export const updateProductVariantController: RequestHandler =
  async (req, res, next) => {
    try {
      const admin = requireAuthenticatedAdmin(req, res);

      if (!admin) return;

      const productId = parseId(req.params.id);
      const variantId = parseId(req.params.variantId);

      const variant = await updateProductVariantService(
        productId,
        variantId,
        req.body
      );

      await auditCatalogMutation(
        req,
        admin,
        "PRODUCT_VARIANT_UPDATED",
        "PRODUCT_VARIANT",
        variant.id,
        {
          productId,
          updatedFields: Object.keys(req.body ?? {})
        }
      );

      return res.status(200).json({
        status: "ok",
        message: "Variante actualizada correctamente.",
        data: variant
      });
    } catch (error) {
      return next(error);
    }
  };


// Desactivación lógica de variante.
export const deactivateProductVariantController: RequestHandler =
  async (req, res, next) => {
    try {
      const admin = requireAuthenticatedAdmin(req, res);

      if (!admin) return;

      const productId = parseId(req.params.id);
      const variantId = parseId(req.params.variantId);

      // Consultar el estado previo de la variante.
      const currentVariant = await getProductVariant(
        productId,
        variantId
      );

      // Ejecutar la desactivación.
      const variant = await deactivateProductVariantService(
        productId,
        variantId
      );

      // Registrar auditoría únicamente si hubo un cambio real.
      if (currentVariant.isActive === 1 && variant.isActive === 0) {
        await auditCatalogMutation(
          req,
          admin,
          "PRODUCT_VARIANT_DEACTIVATED",
          "PRODUCT_VARIANT",
          variant.id,
          { productId }
        );
      }

      return res.status(200).json({
        status: "ok",
        message: "Variante desactivada correctamente.",
        data: variant
      });
    } catch (error) {
      return next(error);
    }
  };

