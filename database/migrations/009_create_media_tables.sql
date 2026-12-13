
CREATE TABLE media_assets (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    storage_key VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size BIGINT UNSIGNED NOT NULL,
    width INT UNSIGNED NOT NULL,
    height INT UNSIGNED NOT NULL,

    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE KEY uq_media_assets_storage_key (storage_key),

    CONSTRAINT chk_media_assets_storage_key
        CHECK (CHAR_LENGTH(TRIM(storage_key)) > 0),

    CONSTRAINT chk_media_assets_filename
        CHECK (CHAR_LENGTH(TRIM(original_filename)) > 0),

    CONSTRAINT chk_media_assets_mime_type
        CHECK (CHAR_LENGTH(TRIM(mime_type)) > 0),

    CONSTRAINT chk_media_assets_file_size
        CHECK (file_size > 0),

    CONSTRAINT chk_media_assets_width
        CHECK (width > 0),

    CONSTRAINT chk_media_assets_height
        CHECK (height > 0)
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE product_media (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    product_id BIGINT UNSIGNED NOT NULL,
    media_asset_id BIGINT UNSIGNED NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    is_cover TINYINT(1) NOT NULL DEFAULT 0,

    PRIMARY KEY (id),
    UNIQUE KEY uq_product_media_asset (product_id, media_asset_id),
    KEY idx_product_media_order (product_id, sort_order),
    KEY idx_product_media_asset (media_asset_id),

    CONSTRAINT fk_product_media_product
        FOREIGN KEY (product_id)
        REFERENCES products (id)
        ON UPDATE RESTRICT
        ON DELETE CASCADE,

    CONSTRAINT fk_product_media_asset
        FOREIGN KEY (media_asset_id)
        REFERENCES media_assets (id)
        ON UPDATE RESTRICT
        ON DELETE RESTRICT,

    CONSTRAINT chk_product_media_cover
        CHECK (is_cover IN (0, 1))
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE brand_assets (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    media_asset_id BIGINT UNSIGNED NOT NULL,
    theme VARCHAR(10) NOT NULL,
    season VARCHAR(50) NOT NULL DEFAULT 'default',
    width INT UNSIGNED NOT NULL,
    height INT UNSIGNED NOT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,

    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
        ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE KEY uq_brand_assets_variant
        (theme, season),
    KEY idx_brand_assets_active
        (is_active, theme, season),
    KEY idx_brand_assets_media (media_asset_id),

    CONSTRAINT fk_brand_assets_media
        FOREIGN KEY (media_asset_id)
        REFERENCES media_assets (id)
        ON UPDATE RESTRICT
        ON DELETE RESTRICT,

    CONSTRAINT chk_brand_assets_theme
        CHECK (theme IN ('light', 'dark')),

    CONSTRAINT chk_brand_assets_season
        CHECK (CHAR_LENGTH(TRIM(season)) > 0),

    CONSTRAINT chk_brand_assets_width
        CHECK (width > 0),

    CONSTRAINT chk_brand_assets_height
        CHECK (height > 0),

    CONSTRAINT chk_brand_assets_active
        CHECK (is_active IN (0, 1))
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;
