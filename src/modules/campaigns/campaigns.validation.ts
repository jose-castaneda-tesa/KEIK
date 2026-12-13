
import {
  CampaignType,
  CreateCampaignInput,
  UpdateCampaignInput,
  SetCampaignPublicationInput,
  SetCampaignProductsInput,
} from "./campaigns.types";

export class CampaignValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CampaignValidationError";
  }
}

function requireObject(value: unknown): Record<string, unknown> {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    throw new CampaignValidationError("El cuerpo de la solicitud debe ser un objeto.");
  }

  return value as Record<string, unknown>;
}

function requireString(
  value: unknown,
  field: string,
  maxLength: number,
  allowEmpty = false
): string {
  if (typeof value !== "string") {
    throw new CampaignValidationError(`El campo ${field} debe ser texto.`);
  }

  const normalized = value.trim();

  if ((!allowEmpty && normalized.length === 0) || normalized.length > maxLength) {
    throw new CampaignValidationError(
      `El campo ${field} debe tener ${allowEmpty ? "como máximo" : "entre 1 y"} ${maxLength} caracteres.`
    );
  }

  return normalized;
}

function requireNullableString(
  value: unknown,
  field: string,
  maxLength: number
): string | null {
  if (value === null) return null;
  return requireString(value, field, maxLength, true);
}

function requireCampaignType(value: unknown): CampaignType {
  if (value !== "promotion" && value !== "season") {
    throw new CampaignValidationError(
      "El tipo de campaña debe ser promotion o season."
    );
  }

  return value;
}

function requirePublicationStatus(value: unknown): 0 | 1 {
  if (value !== 0 && value !== 1) {
    throw new CampaignValidationError(
      "El estado de publicación debe ser 0 o 1."
    );
  }

  return value;
}

function requireDate(value: unknown, field: string): string | null {
  if (value === null) return null;

  if (typeof value !== "string" || value.trim().length === 0) {
    throw new CampaignValidationError(
      `El campo ${field} debe ser una fecha ISO válida o null.`
    );
  }

  const normalized = value.trim();
  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) {
    throw new CampaignValidationError(
      `El campo ${field} contiene una fecha inválida.`
    );
  }

  return normalized;
}

function validateDateRange(
  startsAt: string | null | undefined,
  endsAt: string | null | undefined
): void {
  if (startsAt == null || endsAt == null) return;

  if (new Date(endsAt).getTime() <= new Date(startsAt).getTime()) {
    throw new CampaignValidationError(
      "La fecha de finalización debe ser posterior a la fecha de inicio."
    );
  }
}

export function validateCreateCampaign(
  value: unknown
): CreateCampaignInput {
  const body = requireObject(value);

  const startsAt =
    body.startsAt === undefined
      ? undefined
      : requireDate(body.startsAt, "startsAt");

  const endsAt =
    body.endsAt === undefined
      ? undefined
      : requireDate(body.endsAt, "endsAt");

  validateDateRange(startsAt, endsAt);

  return {
    name: requireString(body.name, "name", 180),
    slug: requireString(body.slug, "slug", 200),
    description:
      body.description === undefined
        ? undefined
        : requireNullableString(body.description, "description", 10000),
    campaignType: requireCampaignType(body.campaignType),
    startsAt,
    endsAt,
    isPublished:
      body.isPublished === undefined
        ? 0
        : requirePublicationStatus(body.isPublished),
  };
}

export function validateUpdateCampaign(
  value: unknown
): UpdateCampaignInput {
  const body = requireObject(value);
  const result: UpdateCampaignInput = {};

  if (body.name !== undefined) {
    result.name = requireString(body.name, "name", 180);
  }

  if (body.slug !== undefined) {
    result.slug = requireString(body.slug, "slug", 200);
  }

  if (body.description !== undefined) {
    result.description = requireNullableString(
      body.description,
      "description",
      10000
    );
  }

  if (body.campaignType !== undefined) {
    result.campaignType = requireCampaignType(body.campaignType);
  }

  if (body.startsAt !== undefined) {
    result.startsAt = requireDate(body.startsAt, "startsAt");
  }

  if (body.endsAt !== undefined) {
    result.endsAt = requireDate(body.endsAt, "endsAt");
  }

  if (body.isPublished !== undefined) {
    result.isPublished = requirePublicationStatus(body.isPublished);
  }

  if (Object.keys(result).length === 0) {
    throw new CampaignValidationError(
      "Debe proporcionar al menos un campo para actualizar."
    );
  }

  return result;
}

export function validateCampaignPublication(
  value: unknown
): SetCampaignPublicationInput {
  const body = requireObject(value);

  return {
    isPublished: requirePublicationStatus(body.isPublished),
  };
}

export function validateCampaignProducts(
  value: unknown
): SetCampaignProductsInput {
  const body = requireObject(value);

  if (!Array.isArray(body.products)) {
    throw new CampaignValidationError(
      "El campo products debe ser una lista."
    );
  }

  const products = body.products.map((item, index) => {
    const product = requireObject(item);

    if (
      typeof product.productId !== "number" ||
      !Number.isSafeInteger(product.productId) ||
      product.productId <= 0
    ) {
      throw new CampaignValidationError(
        `El identificador del producto en la posición ${index} no es válido.`
      );
    }

    const sortOrder =
      product.sortOrder === undefined ? index : product.sortOrder;

    if (
      typeof sortOrder !== "number" ||
      !Number.isSafeInteger(sortOrder) ||
      sortOrder < 0
    ) {
      throw new CampaignValidationError(
        `El orden del producto en la posición ${index} no es válido.`
      );
    }

    return {
      productId: product.productId,
      sortOrder,
    };
  });

  const ids = products.map((product) => product.productId);

  if (new Set(ids).size !== ids.length) {
    throw new CampaignValidationError(
      "No se permiten productos duplicados en una campaña."
    );
  }

  return { products };
}
