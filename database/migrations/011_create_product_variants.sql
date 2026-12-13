
-- KEIK
-- Migration 011: Product variants and historical request snapshots
-- Engine: InnoDB | Charset: utf8mb4

-- 1. Product variants
CREATE TABLE IF NOT EXISTS product_variants (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    product_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500) DEFAULT NULL,
    unit VARCHAR(40) NOT NULL,
    min_quantity INT UNSIGNED NOT NULL,
    max_quantity INT UNSIGNED DEFAULT NULL,
    quantity_step INT UNSIGNED NOT NULL DEFAULT 1,
    is_active TINYINT UNSIGNED NOT NULL DEFAULT 1,
    sort_order INT NOT NULL DEFAULT 0,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
        ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE KEY uq_product_variants_product_name (product_id, name),
    KEY idx_product_variants_product_active_order
        (product_id, is_active, sort_order),

    CONSTRAINT fk_product_variants_product
        FOREIGN KEY (product_id)
        REFERENCES products (id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT,

    CONSTRAINT chk_product_variants_name
        CHECK (CHAR_LENGTH(TRIM(name)) > 0),
    CONSTRAINT chk_product_variants_unit
        CHECK (CHAR_LENGTH(TRIM(unit)) > 0),
    CONSTRAINT chk_product_variants_min_quantity
        CHECK (min_quantity > 0),
    CONSTRAINT chk_product_variants_max_quantity
        CHECK (max_quantity IS NULL OR max_quantity >= min_quantity),
    CONSTRAINT chk_product_variants_quantity_step
        CHECK (quantity_step > 0),
    CONSTRAINT chk_product_variants_is_active
        CHECK (is_active IN (0, 1))
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- 2. Variant reference and historical snapshots in request items
ALTER TABLE request_items
    ADD COLUMN variant_id BIGINT UNSIGNED DEFAULT NULL
        AFTER product_id,
    ADD COLUMN variant_name_snapshot VARCHAR(100) DEFAULT NULL
        AFTER product_name_snapshot,
    ADD COLUMN variant_description_snapshot VARCHAR(500) DEFAULT NULL
        AFTER variant_name_snapshot,
    ADD COLUMN variant_unit_snapshot VARCHAR(40) DEFAULT NULL
        AFTER variant_description_snapshot,
    ADD COLUMN variant_min_quantity_snapshot INT UNSIGNED DEFAULT NULL
        AFTER variant_unit_snapshot,
    ADD COLUMN variant_max_quantity_snapshot INT UNSIGNED DEFAULT NULL
        AFTER variant_min_quantity_snapshot,
    ADD COLUMN variant_quantity_step_snapshot INT UNSIGNED DEFAULT NULL
        AFTER variant_max_quantity_snapshot,
    ADD KEY idx_request_items_variant (variant_id),
    ADD CONSTRAINT fk_request_items_variant
        FOREIGN KEY (variant_id)
        REFERENCES product_variants (id)
        ON DELETE SET NULL
        ON UPDATE RESTRICT,

    
    ADD CONSTRAINT chk_request_items_variant_snapshot
        CHECK (
            (
                variant_name_snapshot IS NULL
                AND variant_description_snapshot IS NULL
                AND variant_unit_snapshot IS NULL
                AND variant_min_quantity_snapshot IS NULL
                AND variant_max_quantity_snapshot IS NULL
                AND variant_quantity_step_snapshot IS NULL
            )
            OR
            (
                variant_name_snapshot IS NOT NULL
                AND CHAR_LENGTH(TRIM(variant_name_snapshot)) > 0
                AND variant_unit_snapshot IS NOT NULL
                AND CHAR_LENGTH(TRIM(variant_unit_snapshot)) > 0
                AND variant_min_quantity_snapshot IS NOT NULL
                AND variant_min_quantity_snapshot > 0
                AND (
                    variant_max_quantity_snapshot IS NULL
                    OR variant_max_quantity_snapshot >= variant_min_quantity_snapshot
                )
                AND variant_quantity_step_snapshot IS NOT NULL
                AND variant_quantity_step_snapshot > 0
            )
        );

