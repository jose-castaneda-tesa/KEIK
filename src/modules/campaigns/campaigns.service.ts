
import type {
  Campaign,
  CampaignWithProducts,
  CreateCampaignInput,
  UpdateCampaignInput,
  CampaignProductItem,
} from "./campaigns.types";

import {
  CatalogNotFoundError,
} from "../catalog/catalog.service";

import {
  CampaignValidationError,
} from "./campaigns.validation";

import {
  validateCreateCampaign,
  validateUpdateCampaign,
  validateCampaignPublication,
  validateCampaignProducts,
} from "./campaigns.validation";

import {
  CampaignProductNotFoundError,
  findAllCampaigns,
  findPublishedCampaigns,
  findCampaignById,
  findCampaignBySlug,
  createCampaign,
  updateCampaign,
  updateCampaignPublication,
  findCampaignProducts,
  replaceCampaignProducts,
} from "./campaigns.repository";

export class CampaignNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CampaignNotFoundError";
  }
}

async function getCampaignOrFail(id: number): Promise<Campaign> {
  const campaign = await findCampaignById(id);

  if (!campaign) {
    throw new CampaignNotFoundError(
      "La campaña solicitada no existe."
    );
  }

  return campaign;
}

export async function listAdminCampaigns(): Promise<Campaign[]> {
  return findAllCampaigns();
}

export async function listPublicCampaigns(): Promise<Campaign[]> {
  return findPublishedCampaigns();
}

export async function getAdminCampaign(
  id: number
): Promise<CampaignWithProducts> {
  const campaign = await getCampaignOrFail(id);
  const products = await findCampaignProducts(id);

  return {
    ...campaign,
    products,
  };
}

export async function getPublicCampaign(
  slug: string
): Promise<CampaignWithProducts> {
  const campaign = await findCampaignBySlug(slug);

  if (!campaign) {
    throw new CampaignNotFoundError(
      "La campaña solicitada no existe o no está disponible."
    );
  }

  const products = await findCampaignProducts(campaign.id);

  return {
    ...campaign,
    products,
  };
}

export async function createCampaignService(
  input: unknown
): Promise<Campaign> {
  const validatedInput: CreateCampaignInput =
    validateCreateCampaign(input);

  const campaignId = await createCampaign(validatedInput);

  return getCampaignOrFail(campaignId);
}

export async function updateCampaignService(
  id: number,
  input: unknown
): Promise<Campaign> {
  const validatedInput: UpdateCampaignInput =
    validateUpdateCampaign(input);

  const currentCampaign = await getCampaignOrFail(id);

  const effectiveStartsAt =
    validatedInput.startsAt !== undefined
      ? validatedInput.startsAt
      : currentCampaign.startsAt?.toISOString() ?? null;

  const effectiveEndsAt =
    validatedInput.endsAt !== undefined
      ? validatedInput.endsAt
      : currentCampaign.endsAt?.toISOString() ?? null;

  if (
    effectiveStartsAt !== null &&
    effectiveEndsAt !== null &&
    new Date(effectiveEndsAt).getTime() <=
      new Date(effectiveStartsAt).getTime()
  ) {
    throw new CampaignValidationError(
      "La fecha de finalización debe ser posterior a la fecha de inicio."
    );
  }

  await updateCampaign(id, validatedInput);

  return getCampaignOrFail(id);
}

export async function updateCampaignPublicationService(
  id: number,
  input: unknown
): Promise<Campaign> {
  const validatedInput = validateCampaignPublication(input);

  await getCampaignOrFail(id);

  await updateCampaignPublication(
    id,
    validatedInput.isPublished
  );

  return getCampaignOrFail(id);
}


export async function setCampaignProductsService(
  id: number,
  input: unknown
): Promise<CampaignWithProducts> {
  const validatedInput = validateCampaignProducts(input);

  await getCampaignOrFail(id);

  try {
    await replaceCampaignProducts(
      id,
      validatedInput.products
    );
  } catch (error) {
    if (error instanceof CampaignProductNotFoundError) {
      throw new CatalogNotFoundError(error.message);
    }

    throw error;
  }

  return getAdminCampaign(id);
}

