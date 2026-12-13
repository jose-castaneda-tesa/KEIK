
import type { RequestHandler } from "express";

import type { AuthenticatedAdmin } from "../auth/auth.types";
import { recordAuditEvent } from "../audit/audit.service";

import {
  listPublicCampaigns,
  listAdminCampaigns,
  getPublicCampaign,
  getAdminCampaign,
  createCampaignService,
  updateCampaignService,
  updateCampaignPublicationService,
  setCampaignProductsService,
  CampaignNotFoundError,
} from "./campaigns.service";

import { CampaignValidationError } from "./campaigns.validation";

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
    throw new CampaignValidationError(
      "El identificador proporcionado no es válido."
    );
  }

  const id = Number(value);

  if (!Number.isSafeInteger(id)) {
    throw new CampaignValidationError(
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
      message: "Autenticación requerida.",
    });

    return null;
  }

  return admin;
}

async function auditCampaignMutation(
  req: Parameters<RequestHandler>[0],
  admin: AuthenticatedAdmin,
  action: string,
  campaignId: number,
  details: Record<string, unknown> = {}
): Promise<void> {
  await recordAuditEvent({
    adminUserId: admin.id,
    action,
    entityType: "CAMPAIGN",
    entityId: campaignId,
    details: {
      ...details,
      sessionId: admin.sessionId,
    },
    ipAddress: req.ip ?? null,
  });
}

// ======================================================
// CONSULTAS PÚBLICAS
// ======================================================

export const listPublicCampaignsController: RequestHandler =
  async (_req, res, next) => {
    try {
      const campaigns = await listPublicCampaigns();

      return res.status(200).json({
        status: "ok",
        data: campaigns,
      });
    } catch (error) {
      return next(error);
    }
  };

export const getPublicCampaignController: RequestHandler =
  async (req, res, next) => {
    try {
      const slug = req.params.slug;

      if (typeof slug !== "string" || slug.trim().length === 0) {
        throw new CampaignValidationError(
          "El identificador URL de la campaña no es válido."
        );
      }

      const campaign = await getPublicCampaign(slug);

      return res.status(200).json({
        status: "ok",
        data: campaign,
      });
    } catch (error) {
      return next(error);
    }
  };

// ======================================================
// CONSULTAS ADMINISTRATIVAS
// ======================================================

export const adminListCampaignsController: RequestHandler =
  async (req, res, next) => {
    try {
      const admin = requireAuthenticatedAdmin(req, res);

      if (!admin) return;

      const campaigns = await listAdminCampaigns();

      return res.status(200).json({
        status: "ok",
        data: campaigns,
      });
    } catch (error) {
      return next(error);
    }
  };

export const adminGetCampaignController: RequestHandler =
  async (req, res, next) => {
    try {
      const admin = requireAuthenticatedAdmin(req, res);

      if (!admin) return;

      const id = parseId(req.params.id);
      const campaign = await getAdminCampaign(id);

      return res.status(200).json({
        status: "ok",
        data: campaign,
      });
    } catch (error) {
      return next(error);
    }
  };

// ======================================================
// CREACIÓN Y ACTUALIZACIÓN
// ======================================================

export const createCampaignController: RequestHandler =
  async (req, res, next) => {
    try {
      const admin = requireAuthenticatedAdmin(req, res);

      if (!admin) return;

      const campaign = await createCampaignService(req.body);

      await auditCampaignMutation(
        req,
        admin,
        "CAMPAIGN_CREATED",
        campaign.id,
        {
          name: campaign.name,
          slug: campaign.slug,
          campaignType: campaign.campaignType,
        }
      );

      return res.status(201).json({
        status: "ok",
        message: "Campaña creada correctamente.",
        data: campaign,
      });
    } catch (error) {
      return next(error);
    }
  };

export const updateCampaignController: RequestHandler =
  async (req, res, next) => {
    try {
      const admin = requireAuthenticatedAdmin(req, res);

      if (!admin) return;

      const id = parseId(req.params.id);
      const campaign = await updateCampaignService(id, req.body);

      await auditCampaignMutation(
        req,
        admin,
        "CAMPAIGN_UPDATED",
        campaign.id,
        {
          updatedFields: Object.keys(req.body ?? {}),
        }
      );

      return res.status(200).json({
        status: "ok",
        message: "Campaña actualizada correctamente.",
        data: campaign,
      });
    } catch (error) {
      return next(error);
    }
  };

// ======================================================
// PUBLICACIÓN
// ======================================================

export const updateCampaignPublicationController: RequestHandler =
  async (req, res, next) => {
    try {
      const admin = requireAuthenticatedAdmin(req, res);

      if (!admin) return;

      const id = parseId(req.params.id);

      const campaign = await updateCampaignPublicationService(
        id,
        req.body
      );

      await auditCampaignMutation(
        req,
        admin,
        campaign.isPublished === 1
          ? "CAMPAIGN_PUBLISHED"
          : "CAMPAIGN_UNPUBLISHED",
        campaign.id,
        {
          isPublished: campaign.isPublished,
        }
      );

      return res.status(200).json({
        status: "ok",
        message: campaign.isPublished === 1
          ? "Campaña publicada correctamente."
          : "Campaña despublicada correctamente.",
        data: campaign,
      });
    } catch (error) {
      return next(error);
    }
  };

// ======================================================
// ASOCIACIÓN DE PRODUCTOS
// ======================================================

export const setCampaignProductsController: RequestHandler =
  async (req, res, next) => {
    try {
      const admin = requireAuthenticatedAdmin(req, res);

      if (!admin) return;

      const id = parseId(req.params.id);

      const campaign = await setCampaignProductsService(
        id,
        req.body
      );

      await auditCampaignMutation(
        req,
        admin,
        "CAMPAIGN_PRODUCTS_UPDATED",
        campaign.id,
        {
          productIds: campaign.products.map(
            (product) => product.id
          ),
        }
      );

      return res.status(200).json({
        status: "ok",
        message: "Productos de la campaña actualizados correctamente.",
        data: campaign,
      });
    } catch (error) {
      return next(error);
    }
  };
