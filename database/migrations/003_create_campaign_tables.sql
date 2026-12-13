
CREATE TABLE campaigns (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(180) NOT NULL,
    slug VARCHAR(200) NOT NULL,
    description TEXT NULL,
    campaign_type VARCHAR(20) NOT NULL,
    starts_at DATETIME(3) NULL,
    ends_at DATETIME(3) NULL,
    is_published TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
        ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE KEY uq_campaigns_slug (slug),
    KEY idx_campaigns_publication_dates
        (is_published, starts_at, ends_at),

    CONSTRAINT chk_campaigns_name
        CHECK (CHAR_LENGTH(TRIM(name)) > 0),

    CONSTRAINT chk_campaigns_slug
        CHECK (CHAR_LENGTH(TRIM(slug)) > 0),

    CONSTRAINT chk_campaigns_type
        CHECK (campaign_type IN ('promotion', 'season')),

    CONSTRAINT chk_campaigns_dates
        CHECK (
            starts_at IS NULL
            OR ends_at IS NULL
            OR ends_at > starts_at
        ),

    CONSTRAINT chk_campaigns_published
        CHECK (is_published IN (0, 1))
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE campaign_products (
    campaign_id BIGINT UNSIGNED NOT NULL,
    product_id BIGINT UNSIGNED NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,

    PRIMARY KEY (campaign_id, product_id),
    KEY idx_campaign_products_product (product_id),

    CONSTRAINT fk_campaign_products_campaign
        FOREIGN KEY (campaign_id)
        REFERENCES campaigns (id)
        ON UPDATE RESTRICT
        ON DELETE CASCADE,

    CONSTRAINT fk_campaign_products_product
        FOREIGN KEY (product_id)
        REFERENCES products (id)
        ON UPDATE RESTRICT
        ON DELETE RESTRICT
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;
