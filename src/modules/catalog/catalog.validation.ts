
import type {
  CatalogStatus,
  CreateCategoryInput,
  UpdateCategoryInput,
  CreateProductInput,
  UpdateProductInput,
  CreateProductVariantInput,
  UpdateProductVariantInput,
} from "./catalog.types";

export class CatalogValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CatalogValidationError";
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function requireObject(value: unknown): Record<string, unknown> {
  if (!isObject(value)) {
    throw new CatalogValidationError("El cuerpo de la solicitud no es válido.");
  }

  return value;
}

function requireString(
  value: unknown,
  field: string,
  maxLength: number,
  allowEmpty = false,
): string {
  if (typeof value !== "string") {
    throw new CatalogValidationError(`${field} debe ser un texto.`);
  }

  const normalized = value.trim();

  if ((!allowEmpty && normalized.length === 0) || normalized.length > maxLength) {
    throw new CatalogValidationError(`${field} no cumple la longitud permitida.`);
  }

  return normalized;
}

function optionalString(
  value: unknown,
  field: string,
  maxLength: number,
): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;

  return requireString(value, field, maxLength, true);
}

function requirePositiveInteger(value: unknown, field: string): number {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value <= 0
  ) {
    throw new CatalogValidationError(`${field} debe ser un entero mayor que cero.`);
  }

  return value;
}

function optionalPositiveInteger(
  value: unknown,
  field: string,
): number | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;

  return requirePositiveInteger(value, field);
}

function requireNonNegativeInteger(value: unknown, field: string): number {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0
  ) {
    throw new CatalogValidationError(`${field} debe ser un entero igual o mayor que cero.`);
  }

  return value;
}

function requireStatus(value: unknown, field: string): CatalogStatus {
  if (value !== 0 && value !== 1) {
    throw new CatalogValidationError(`${field} solo admite los valores 0 o 1.`);
  }

  return value;
}

function validateQuantityRules(
  minQuantity: number | undefined,
  maxQuantity: number | null | undefined,
  quantityStep: number | undefined,
): void {
  if (maxQuantity !== undefined && maxQuantity !== null) {
    if (
      minQuantity !== undefined &&
      maxQuantity < minQuantity
    ) {
      throw new CatalogValidationError(
        "La cantidad máxima no puede ser inferior a la cantidad mínima.",
      );
    }
  }

  if (quantityStep !== undefined && quantityStep <= 0) {
    throw new CatalogValidationError(
      "El incremento de cantidad debe ser mayor que cero.",
    );
  }
}

function validateReferencePrice(value: unknown): string | null | undefined {
  if (value === undefined || value === null) return value;

  if (
    typeof value !== "string" ||
    !/^\d{1,10}(\.\d{1,2})?$/.test(value)
  ) {
    throw new CatalogValidationError(
      "El precio de referencia debe ser un decimal positivo válido.",
    );
  }

  return value;
}

export function validateCreateCategory(
  input: unknown,
): CreateCategoryInput {
  const data = requireObject(input);

  const name = requireString(data.name, "El nombre", 120);

  const description = optionalString(
    data.description,
    "La descripción",
    500,
  );

  const isActive =
    data.isActive === undefined
      ? undefined
      : requireStatus(data.isActive, "El estado");

  const sortOrder =
    data.sortOrder === undefined
      ? undefined
      : requireNonNegativeInteger(data.sortOrder, "El orden");

  return {
    name,
    ...(description !== undefined && { description }),
    ...(isActive !== undefined && { isActive }),
    ...(sortOrder !== undefined && { sortOrder }),
  };
}

export function validateUpdateCategory(
  input: unknown,
): UpdateCategoryInput {
  const data = requireObject(input);
  const result: UpdateCategoryInput = {};

  if (data.name !== undefined) {
    result.name = requireString(data.name, "El nombre", 120);
  }

  if (data.description !== undefined) {
    result.description = optionalString(
      data.description,
      "La descripción",
      500,
    ) ?? null;
  }

  if (data.isActive !== undefined) {
    result.isActive = requireStatus(data.isActive, "El estado");
  }

  if (data.sortOrder !== undefined) {
    result.sortOrder = requireNonNegativeInteger(data.sortOrder, "El orden");
  }

  if (Object.keys(result).length === 0) {
    throw new CatalogValidationError(
      "Debe proporcionar al menos un campo para actualizar.",
    );
  }

  return result;
}

export function validateCreateProduct(
  input: unknown,
): CreateProductInput {
  const data = requireObject(input);

  const minQuantity = requirePositiveInteger(
    data.minQuantity,
    "La cantidad mínima",
  );

  const maxQuantity = optionalPositiveInteger(
    data.maxQuantity,
    "La cantidad máxima",
  );

  const quantityStep =
    data.quantityStep === undefined
      ? 1
      : requirePositiveInteger(data.quantityStep, "El incremento");

  validateQuantityRules(minQuantity, maxQuantity, quantityStep);

  const categoryId = optionalPositiveInteger(
    data.categoryId,
    "La categoría",
  );

  const isAvailable =
    data.isAvailable === undefined
      ? undefined
      : requireStatus(data.isAvailable, "La disponibilidad");

  const referencePrice = validateReferencePrice(data.referencePrice);

  return {
    ...(categoryId !== undefined && { categoryId }),
    name: requireString(data.name, "El nombre", 180),
    slug: requireString(data.slug, "El slug", 200),
    description: optionalString(data.description, "La descripción", 5000),
    productType: requireString(data.productType, "El tipo de producto", 30),
    ...(referencePrice !== undefined && { referencePrice }),
    minQuantity,
    ...(maxQuantity !== undefined && { maxQuantity }),
    quantityStep,
    ...(isAvailable !== undefined && { isAvailable }),
  };
}

export function validateUpdateProduct(
  input: unknown,
): UpdateProductInput {
  const data = requireObject(input);
  const result: UpdateProductInput = {};

  if (data.categoryId !== undefined) {
    result.categoryId = optionalPositiveInteger(
      data.categoryId,
      "La categoría",
    ) ?? null;
  }

  if (data.name !== undefined) {
    result.name = requireString(data.name, "El nombre", 180);
  }

  if (data.slug !== undefined) {
    result.slug = requireString(data.slug, "El slug", 200);
  }

  if (data.description !== undefined) {
    result.description = optionalString(
      data.description,
      "La descripción",
      5000,
    ) ?? null;
  }

  if (data.productType !== undefined) {
    result.productType = requireString(
      data.productType,
      "El tipo de producto",
      30,
    );
  }

  if (data.referencePrice !== undefined) {
    result.referencePrice = validateReferencePrice(data.referencePrice) ?? null;
  }

  if (data.minQuantity !== undefined) {
    result.minQuantity = requirePositiveInteger(
      data.minQuantity,
      "La cantidad mínima",
    );
  }

  if (data.maxQuantity !== undefined) {
    result.maxQuantity = optionalPositiveInteger(
      data.maxQuantity,
      "La cantidad máxima",
    ) ?? null;
  }

  if (data.quantityStep !== undefined) {
    result.quantityStep = requirePositiveInteger(
      data.quantityStep,
      "El incremento",
    );
  }

  if (data.isAvailable !== undefined) {
    result.isAvailable = requireStatus(
      data.isAvailable,
      "La disponibilidad",
    );
  }

  validateQuantityRules(
    result.minQuantity,
    result.maxQuantity,
    result.quantityStep,
  );

  if (Object.keys(result).length === 0) {
    throw new CatalogValidationError(
      "Debe proporcionar al menos un campo para actualizar.",
    );
  }

  return result;
}

export function validateCreateProductVariant(
  input: unknown,
): CreateProductVariantInput {
  const data = requireObject(input);

  const minQuantity = requirePositiveInteger(
    data.minQuantity,
    "La cantidad mínima",
  );

  const maxQuantity = optionalPositiveInteger(
    data.maxQuantity,
    "La cantidad máxima",
  );

  const quantityStep =
    data.quantityStep === undefined
      ? 1
      : requirePositiveInteger(data.quantityStep, "El incremento");

  validateQuantityRules(minQuantity, maxQuantity, quantityStep);

  const isActive =
    data.isActive === undefined
      ? undefined
      : requireStatus(data.isActive, "El estado");

  const sortOrder =
    data.sortOrder === undefined
      ? undefined
      : requireNonNegativeInteger(data.sortOrder, "El orden");

  return {
    name: requireString(data.name, "El nombre", 100),
    description: optionalString(data.description, "La descripción", 500),
    unit: requireString(data.unit, "La unidad", 40),
    minQuantity,
    ...(maxQuantity !== undefined && { maxQuantity }),
    quantityStep,
    ...(isActive !== undefined && { isActive }),
    ...(sortOrder !== undefined && { sortOrder }),
  };
}

export function validateUpdateProductVariant(
  input: unknown,
): UpdateProductVariantInput {
  const data = requireObject(input);
  const result: UpdateProductVariantInput = {};

  if (data.name !== undefined) {
    result.name = requireString(data.name, "El nombre", 100);
  }

  if (data.description !== undefined) {
    result.description = optionalString(
      data.description,
      "La descripción",
      500,
    ) ?? null;
  }

  if (data.unit !== undefined) {
    result.unit = requireString(data.unit, "La unidad", 40);
  }

  if (data.minQuantity !== undefined) {
    result.minQuantity = requirePositiveInteger(
      data.minQuantity,
      "La cantidad mínima",
    );
  }

  if (data.maxQuantity !== undefined) {
    result.maxQuantity = optionalPositiveInteger(
      data.maxQuantity,
      "La cantidad máxima",
    ) ?? null;
  }

  if (data.quantityStep !== undefined) {
    result.quantityStep = requirePositiveInteger(
      data.quantityStep,
      "El incremento",
    );
  }

  if (data.isActive !== undefined) {
    result.isActive = requireStatus(data.isActive, "El estado");
  }

  if (data.sortOrder !== undefined) {
    result.sortOrder = requireNonNegativeInteger(
      data.sortOrder,
      "El orden",
    );
  }

  validateQuantityRules(
    result.minQuantity,
    result.maxQuantity,
    result.quantityStep,
  );

  if (Object.keys(result).length === 0) {
    throw new CatalogValidationError(
      "Debe proporcionar al menos un campo para actualizar.",
    );
  }

  return result;
}
