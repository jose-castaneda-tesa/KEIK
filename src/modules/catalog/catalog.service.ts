
import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryInput,
  Product,
  CreateProductInput,
  UpdateProductInput,
  ProductVariant,
  CreateProductVariantInput,
  UpdateProductVariantInput,
} from "./catalog.types";

import {
  findAllCategories,
  findCategoryById,
  createCategory,
  updateCategory,
  findAllProducts,
  findProductById,
  findProductBySlug,
  createProduct,
  updateProduct,
  softDeleteProduct,
  findVariantsByProductId,
  findVariantById,
  createProductVariant,
  updateProductVariant,
  deactivateProductVariant,
} from "./catalog.repository";

import {
  CatalogValidationError,
  validateCreateCategory,
  validateUpdateCategory,
  validateCreateProduct,
  validateUpdateProduct,
  validateCreateProductVariant,
  validateUpdateProductVariant,
} from "./catalog.validation";

export class CatalogNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CatalogNotFoundError";
  }
}

/**
 * Lista las categorías.
 * Por defecto devuelve únicamente las activas.
 */
export async function listCategories(
  includeInactive = false,
): Promise<Category[]> {
  return findAllCategories(includeInactive);
}

/**
 * Consulta una categoría por su identificador.
 */
export async function getCategory(
  id: number,
): Promise<Category> {
  const category = await findCategoryById(id);

  if (!category) {
    throw new CatalogNotFoundError(
      "La categoría solicitada no existe.",
    );
  }

  return category;
}

/**
 * Crea una categoría después de validar sus datos.
 */
export async function createCategoryService(
  input: unknown,
): Promise<Category> {
  const validatedInput: CreateCategoryInput =
    validateCreateCategory(input);

  const categoryId = await createCategory(validatedInput);
  const category = await findCategoryById(categoryId);

  if (!category) {
    throw new Error(
      "No se pudo recuperar la categoría recién creada.",
    );
  }

  return category;
}

/**
 * Actualiza una categoría existente.
 */
export async function updateCategoryService(
  id: number,
  input: unknown,
): Promise<Category> {
  const validatedInput: UpdateCategoryInput =
    validateUpdateCategory(input);

  await getCategory(id);
  await updateCategory(id, validatedInput);

  return getCategory(id);
}

/**
 * Lista los productos.
 * Por defecto devuelve únicamente los disponibles.
 */
export async function listProducts(
  includeUnavailable = false,
): Promise<Product[]> {
  return findAllProducts(includeUnavailable);
}

/**
 * Consulta un producto por su identificador.
 */
export async function getProduct(
  id: number,
): Promise<Product> {
  const product = await findProductById(id);

  if (!product) {
    throw new CatalogNotFoundError(
      "El producto solicitado no existe.",
    );
  }

  return product;
}

/**
 * Comprueba que una categoría exista antes de asociarla
 * a un producto.
 */
async function validateProductCategory(categoryId: number | null | undefined): Promise<void> {
  if (categoryId === undefined || categoryId === null) {
    return;
  }

  const category = await getCategory(categoryId);

  if (category.isActive !== 1) {
    throw new CatalogValidationError(
      "No se puede asociar un producto a una categoría inactiva."
    );
  }
}

/**
 * Comprueba que el slug no esté reservado por otro producto.
 * También considera los productos eliminados lógicamente,
 * porque su slug continúa siendo único en la base de datos.
 */
async function validateUniqueProductSlug(
  slug: string,
  currentProductId?: number,
): Promise<void> {
  const existingProduct = await findProductBySlug(slug);

  if (
    existingProduct &&
    existingProduct.id !== currentProductId
  ) {
    throw new CatalogValidationError(
      "El identificador URL del producto ya está registrado.",
    );
  }
}

/**
 * Crea un producto después de validar sus datos,
 * su categoría y la disponibilidad de su slug.
 */
export async function createProductService(
  input: unknown,
): Promise<Product> {
  const validatedInput: CreateProductInput =
    validateCreateProduct(input);

  await validateProductCategory(validatedInput.categoryId);

  await validateUniqueProductSlug(validatedInput.slug);

  const productId = await createProduct(validatedInput);

  return getProduct(productId);
}

/**
 * Actualiza un producto existente.
 *
 * Las reglas de cantidad se comprueban utilizando
 * los valores nuevos junto con los valores persistidos
 * que no hayan sido modificados.
 */
export async function updateProductService(
  id: number,
  input: unknown,
): Promise<Product> {
  const validatedInput: UpdateProductInput =
    validateUpdateProduct(input);

  const currentProduct = await getProduct(id);

  await validateProductCategory(validatedInput.categoryId);

  if (validatedInput.slug !== undefined) {
    await validateUniqueProductSlug(
      validatedInput.slug,
      id,
    );
  }

  const effectiveMinQuantity =
    validatedInput.minQuantity !== undefined
      ? validatedInput.minQuantity
      : currentProduct.minQuantity;

  const effectiveMaxQuantity =
    validatedInput.maxQuantity !== undefined
      ? validatedInput.maxQuantity
      : currentProduct.maxQuantity;

  const effectiveQuantityStep =
    validatedInput.quantityStep !== undefined
      ? validatedInput.quantityStep
      : currentProduct.quantityStep;

  if (
    effectiveMaxQuantity !== null &&
    effectiveMaxQuantity < effectiveMinQuantity
  ) {
    throw new CatalogValidationError(
      "La cantidad máxima no puede ser inferior a la cantidad mínima.",
    );
  }

  if (effectiveMinQuantity <= 0) {
    throw new CatalogValidationError(
      "La cantidad mínima debe ser mayor que cero.",
    );
  }

  if (effectiveQuantityStep <= 0) {
    throw new CatalogValidationError(
      "El incremento de cantidad debe ser mayor que cero.",
    );
  }

  await updateProduct(id, validatedInput);

  return getProduct(id);
}

/**
 * Elimina un producto mediante eliminación lógica.
 * No borra físicamente su registro ni su historial.
 */
export async function deleteProductService(
  id: number,
): Promise<void> {
  await getProduct(id);

  const deleted = await softDeleteProduct(id);

  if (!deleted) {
    throw new Error(
      "No se pudo realizar la eliminación lógica del producto.",
    );
  }
}


export async function listProductVariants(
  productId: number,
  includeInactive = false,
): Promise<ProductVariant[]> {
  await getProduct(productId);

  return findVariantsByProductId(
    productId,
    includeInactive,
  );
}


export async function getProductVariant(
  productId: number,
  variantId: number,
): Promise<ProductVariant> {
  await getProduct(productId);

  const variant = await findVariantById(
    variantId,
    productId,
  );

  if (!variant) {
    throw new CatalogNotFoundError(
      "La variante solicitada no existe para este producto.",
    );
  }

  return variant;
}


export async function createProductVariantService(
  productId: number,
  input: unknown,
): Promise<ProductVariant> {
  await getProduct(productId);

  const validatedInput: CreateProductVariantInput =
    validateCreateProductVariant(input);

  const variantId = await createProductVariant(
    productId,
    validatedInput,
  );

  const variant = await findVariantById(
    variantId,
    productId,
  );

  if (!variant) {
    throw new Error(
      "No se pudo recuperar la variante recién creada.",
    );
  }

  return variant;
}


export async function updateProductVariantService(
  productId: number,
  variantId: number,
  input: unknown,
): Promise<ProductVariant> {
  const validatedInput: UpdateProductVariantInput =
    validateUpdateProductVariant(input);

  const currentVariant = await getProductVariant(
    productId,
    variantId,
  );

  const effectiveMinQuantity =
    validatedInput.minQuantity !== undefined
      ? validatedInput.minQuantity
      : currentVariant.minQuantity;

  const effectiveMaxQuantity =
    validatedInput.maxQuantity !== undefined
      ? validatedInput.maxQuantity
      : currentVariant.maxQuantity;

  const effectiveQuantityStep =
    validatedInput.quantityStep !== undefined
      ? validatedInput.quantityStep
      : currentVariant.quantityStep;

  if (
    effectiveMaxQuantity !== null &&
    effectiveMaxQuantity < effectiveMinQuantity
  ) {
    throw new CatalogValidationError(
      "La cantidad máxima no puede ser inferior a la cantidad mínima.",
    );
  }

  if (effectiveMinQuantity <= 0) {
    throw new CatalogValidationError(
      "La cantidad mínima debe ser mayor que cero.",
    );
  }

  if (effectiveQuantityStep <= 0) {
    throw new CatalogValidationError(
      "El incremento de cantidad debe ser mayor que cero.",
    );
  }

  await updateProductVariant(
    variantId,
    productId,
    validatedInput,
  );

  return getProductVariant(productId, variantId);
}


export async function deactivateProductVariantService(
  productId: number,
  variantId: number,
): Promise<ProductVariant> {
  const currentVariant = await getProductVariant(
    productId,
    variantId,
  );

  if (currentVariant.isActive === 0) {
    return currentVariant;
  }

  const deactivated = await deactivateProductVariant(
    variantId,
    productId,
  );

  if (!deactivated) {
    throw new Error(
      "No se pudo desactivar la variante.",
    );
  }

  return getProductVariant(productId, variantId);
}