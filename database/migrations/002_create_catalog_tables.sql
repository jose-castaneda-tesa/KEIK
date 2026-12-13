
CREATE TABLE categories (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    description TEXT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    sort_order INT NOT NULL DEFAULT 0,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
        ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE KEY uq_categories_name (name),
    KEY idx_categories_active_order (is_active, sort_order),

    CONSTRAINT chk_categories_name
        CHECK (CHAR_LENGTH(TRIM(name)) > 0),

    CONSTRAINT chk_categories_active
        CHECK (is_active IN (0, 1))
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE products (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    category_id BIGINT UNSIGNED NULL,
    name VARCHAR(180) NOT NULL,
    slug VARCHAR(200) NOT NULL,
    description TEXT NULL,
    product_type VARCHAR(30) NOT NULL,
    reference_price DECIMAL(12, 2) NULL,
    min_quantity INT UNSIGNED NOT NULL DEFAULT 1,
    max_quantity INT UNSIGNED NULL,
    quantity_step INT UNSIGNED NOT NULL DEFAULT 1,
    is_available TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
        ON UPDATE CURRENT_TIMESTAMP(3),
    deleted_at DATETIME(3) NULL,

    PRIMARY KEY (id),
    UNIQUE KEY uq_products_slug (slug),
    KEY idx_products_category_available (category_id, is_available),
    KEY idx_products_available (is_available),

    CONSTRAINT fk_products_category
        FOREIGN KEY (category_id)
        REFERENCES categories (id)
        ON UPDATE RESTRICT
        ON DELETE SET NULL,

    CONSTRAINT chk_products_name
        CHECK (CHAR_LENGTH(TRIM(name)) > 0),

    CONSTRAINT chk_products_slug
        CHECK (CHAR_LENGTH(TRIM(slug)) > 0),

    CONSTRAINT chk_products_type
        CHECK (CHAR_LENGTH(TRIM(product_type)) > 0),

    CONSTRAINT chk_products_reference_price
        CHECK (reference_price IS NULL OR reference_price >= 0),

    CONSTRAINT chk_products_min_quantity
        CHECK (min_quantity > 0),

    CONSTRAINT chk_products_max_quantity
        CHECK (max_quantity IS NULL OR max_quantity >= min_quantity),

    CONSTRAINT chk_products_quantity_step
        CHECK (quantity_step > 0),

    CONSTRAINT chk_products_available
        CHECK (is_available IN (0, 1))
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE product_options (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    product_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(120) NOT NULL,
    is_required TINYINT(1) NOT NULL DEFAULT 0,
    sort_order INT NOT NULL DEFAULT 0,

    PRIMARY KEY (id),
    UNIQUE KEY uq_product_options_name (product_id, name),
    KEY idx_product_options_order (product_id, sort_order),

    CONSTRAINT fk_product_options_product
        FOREIGN KEY (product_id)
        REFERENCES products (id)
        ON UPDATE RESTRICT
        ON DELETE CASCADE,

    CONSTRAINT chk_product_options_name
        CHECK (CHAR_LENGTH(TRIM(name)) > 0),

    CONSTRAINT chk_product_options_required
        CHECK (is_required IN (0, 1))
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE product_option_values (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    product_option_id BIGINT UNSIGNED NOT NULL,
    value VARCHAR(180) NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1,

    PRIMARY KEY (id),
    UNIQUE KEY uq_product_option_values_value
        (product_option_id, value),
    KEY idx_product_option_values_order
        (product_option_id, is_active, sort_order),

    CONSTRAINT fk_product_option_values_option
        FOREIGN KEY (product_option_id)
        REFERENCES product_options (id)
        ON UPDATE RESTRICT
        ON DELETE CASCADE,

    CONSTRAINT chk_product_option_values_value
        CHECK (CHAR_LENGTH(TRIM(value)) > 0),

    CONSTRAINT chk_product_option_values_active
        CHECK (is_active IN (0, 1))
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE bocadito_types (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    classification VARCHAR(10) NOT NULL,
    name VARCHAR(120) NOT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    sort_order INT NOT NULL DEFAULT 0,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
        ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE KEY uq_bocadito_types_classification_name
        (classification, name),
    KEY idx_bocadito_types_active_order
        (classification, is_active, sort_order),

    CONSTRAINT chk_bocadito_types_classification
        CHECK (classification IN ('salados', 'dulces')),

    CONSTRAINT chk_bocadito_types_name
        CHECK (CHAR_LENGTH(TRIM(name)) > 0),

    CONSTRAINT chk_bocadito_types_active
        CHECK (is_active IN (0, 1))
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE product_bocadito_types (
    product_id BIGINT UNSIGNED NOT NULL,
    bocadito_type_id BIGINT UNSIGNED NOT NULL,

    PRIMARY KEY (product_id, bocadito_type_id),
    KEY idx_product_bocadito_types_type (bocadito_type_id),

    CONSTRAINT fk_product_bocadito_types_product
        FOREIGN KEY (product_id)
        REFERENCES products (id)
        ON UPDATE RESTRICT
        ON DELETE CASCADE,

    CONSTRAINT fk_product_bocadito_types_type
        FOREIGN KEY (bocadito_type_id)
        REFERENCES bocadito_types (id)
        ON UPDATE RESTRICT
        ON DELETE RESTRICT
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;
