"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CatalogNotFoundError = void 0;
exports.listCategories = listCategories;
exports.getCategory = getCategory;
exports.createCategoryService = createCategoryService;
exports.updateCategoryService = updateCategoryService;
exports.listProducts = listProducts;
exports.getProduct = getProduct;
exports.createProductService = createProductService;
exports.updateProductService = updateProductService;
exports.deleteProductService = deleteProductService;
exports.listProductVariants = listProductVariants;
exports.getProductVariant = getProductVariant;
exports.createProductVariantService = createProductVariantService;
exports.updateProductVariantService = updateProductVariantService;
exports.deactivateProductVariantService = deactivateProductVariantService;
const catalog_repository_1 = require("./catalog.repository");
const catalog_validation_1 = require("./catalog.validation");
class CatalogNotFoundError extends Error {
    constructor(message) {
        super(message);
        this.name = "CatalogNotFoundError";
    }
}
exports.CatalogNotFoundError = CatalogNotFoundError;
/**
 * Lista las categorías.
 * Por defecto devuelve únicamente las activas.
 */
async function listCategories(includeInactive = false) {
    return (0, catalog_repository_1.findAllCategories)(includeInactive);
}
/**
 * Consulta una categoría por su identificador.
 */
async function getCategory(id) {
    const category = await (0, catalog_repository_1.findCategoryById)(id);
    if (!category) {
        throw new CatalogNotFoundError("La categoría solicitada no existe.");
    }
    return category;
}
/**
 * Crea una categoría después de validar sus datos.
 */
async function createCategoryService(input) {
    const validatedInput = (0, catalog_validation_1.validateCreateCategory)(input);
    const categoryId = await (0, catalog_repository_1.createCategory)(validatedInput);
    const category = await (0, catalog_repository_1.findCategoryById)(categoryId);
    if (!category) {
        throw new Error("No se pudo recuperar la categoría recién creada.");
    }
    return category;
}
/**
 * Actualiza una categoría existente.
 */
async function updateCategoryService(id, input) {
    const validatedInput = (0, catalog_validation_1.validateUpdateCategory)(input);
    await getCategory(id);
    await (0, catalog_repository_1.updateCategory)(id, validatedInput);
    return getCategory(id);
}
/**
 * Lista los productos.
 * Por defecto devuelve únicamente los disponibles.
 */
async function listProducts(includeUnavailable = false) {
    return (0, catalog_repository_1.findAllProducts)(includeUnavailable);
}
/**
 * Consulta un producto por su identificador.
 */
async function getProduct(id) {
    const product = await (0, catalog_repository_1.findProductById)(id);
    if (!product) {
        throw new CatalogNotFoundError("El producto solicitado no existe.");
    }
    return product;
}
/**
 * Comprueba que una categoría exista antes de asociarla
 * a un producto.
 */
async function validateProductCategory(categoryId) {
    if (categoryId === undefined || categoryId === null) {
        return;
    }
    const category = await getCategory(categoryId);
    if (category.isActive !== 1) {
        throw new catalog_validation_1.CatalogValidationError("No se puede asociar un producto a una categoría inactiva.");
    }
}
/**
 * Comprueba que el slug no esté reservado por otro producto.
 * También considera los productos eliminados lógicamente,
 * porque su slug continúa siendo único en la base de datos.
 */
async function validateUniqueProductSlug(slug, currentProductId) {
    const existingProduct = await (0, catalog_repository_1.findProductBySlug)(slug);
    if (existingProduct &&
        existingProduct.id !== currentProductId) {
        throw new catalog_validation_1.CatalogValidationError("El identificador URL del producto ya está registrado.");
    }
}
/**
 * Crea un producto después de validar sus datos,
 * su categoría y la disponibilidad de su slug.
 */
async function createProductService(input) {
    const validatedInput = (0, catalog_validation_1.validateCreateProduct)(input);
    await validateProductCategory(validatedInput.categoryId);
    await validateUniqueProductSlug(validatedInput.slug);
    const productId = await (0, catalog_repository_1.createProduct)(validatedInput);
    return getProduct(productId);
}
/**
 * Actualiza un producto existente.
 *
 * Las reglas de cantidad se comprueban utilizando
 * los valores nuevos junto con los valores persistidos
 * que no hayan sido modificados.
 */
async function updateProductService(id, input) {
    const validatedInput = (0, catalog_validation_1.validateUpdateProduct)(input);
    const currentProduct = await getProduct(id);
    await validateProductCategory(validatedInput.categoryId);
    if (validatedInput.slug !== undefined) {
        await validateUniqueProductSlug(validatedInput.slug, id);
    }
    const effectiveMinQuantity = validatedInput.minQuantity !== undefined
        ? validatedInput.minQuantity
        : currentProduct.minQuantity;
    const effectiveMaxQuantity = validatedInput.maxQuantity !== undefined
        ? validatedInput.maxQuantity
        : currentProduct.maxQuantity;
    const effectiveQuantityStep = validatedInput.quantityStep !== undefined
        ? validatedInput.quantityStep
        : currentProduct.quantityStep;
    if (effectiveMaxQuantity !== null &&
        effectiveMaxQuantity < effectiveMinQuantity) {
        throw new catalog_validation_1.CatalogValidationError("La cantidad máxima no puede ser inferior a la cantidad mínima.");
    }
    if (effectiveMinQuantity <= 0) {
        throw new catalog_validation_1.CatalogValidationError("La cantidad mínima debe ser mayor que cero.");
    }
    if (effectiveQuantityStep <= 0) {
        throw new catalog_validation_1.CatalogValidationError("El incremento de cantidad debe ser mayor que cero.");
    }
    await (0, catalog_repository_1.updateProduct)(id, validatedInput);
    return getProduct(id);
}
/**
 * Elimina un producto mediante eliminación lógica.
 * No borra físicamente su registro ni su historial.
 */
async function deleteProductService(id) {
    await getProduct(id);
    const deleted = await (0, catalog_repository_1.softDeleteProduct)(id);
    if (!deleted) {
        throw new Error("No se pudo realizar la eliminación lógica del producto.");
    }
}
async function listProductVariants(productId, includeInactive = false) {
    await getProduct(productId);
    return (0, catalog_repository_1.findVariantsByProductId)(productId, includeInactive);
}
async function getProductVariant(productId, variantId) {
    await getProduct(productId);
    const variant = await (0, catalog_repository_1.findVariantById)(variantId, productId);
    if (!variant) {
        throw new CatalogNotFoundError("La variante solicitada no existe para este producto.");
    }
    return variant;
}
async function createProductVariantService(productId, input) {
    await getProduct(productId);
    const validatedInput = (0, catalog_validation_1.validateCreateProductVariant)(input);
    const variantId = await (0, catalog_repository_1.createProductVariant)(productId, validatedInput);
    const variant = await (0, catalog_repository_1.findVariantById)(variantId, productId);
    if (!variant) {
        throw new Error("No se pudo recuperar la variante recién creada.");
    }
    return variant;
}
async function updateProductVariantService(productId, variantId, input) {
    const validatedInput = (0, catalog_validation_1.validateUpdateProductVariant)(input);
    const currentVariant = await getProductVariant(productId, variantId);
    const effectiveMinQuantity = validatedInput.minQuantity !== undefined
        ? validatedInput.minQuantity
        : currentVariant.minQuantity;
    const effectiveMaxQuantity = validatedInput.maxQuantity !== undefined
        ? validatedInput.maxQuantity
        : currentVariant.maxQuantity;
    const effectiveQuantityStep = validatedInput.quantityStep !== undefined
        ? validatedInput.quantityStep
        : currentVariant.quantityStep;
    if (effectiveMaxQuantity !== null &&
        effectiveMaxQuantity < effectiveMinQuantity) {
        throw new catalog_validation_1.CatalogValidationError("La cantidad máxima no puede ser inferior a la cantidad mínima.");
    }
    if (effectiveMinQuantity <= 0) {
        throw new catalog_validation_1.CatalogValidationError("La cantidad mínima debe ser mayor que cero.");
    }
    if (effectiveQuantityStep <= 0) {
        throw new catalog_validation_1.CatalogValidationError("El incremento de cantidad debe ser mayor que cero.");
    }
    await (0, catalog_repository_1.updateProductVariant)(variantId, productId, validatedInput);
    return getProductVariant(productId, variantId);
}
async function deactivateProductVariantService(productId, variantId) {
    const currentVariant = await getProductVariant(productId, variantId);
    if (currentVariant.isActive === 0) {
        return currentVariant;
    }
    const deactivated = await (0, catalog_repository_1.deactivateProductVariant)(variantId, productId);
    if (!deactivated) {
        throw new Error("No se pudo desactivar la variante.");
    }
    return getProductVariant(productId, variantId);
}
//# sourceMappingURL=catalog.service.js.map