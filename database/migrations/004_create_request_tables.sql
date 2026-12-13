
CREATE TABLE customer_requests (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    request_code VARCHAR(40) NOT NULL,
    customer_name VARCHAR(180) NOT NULL,
    customer_phone VARCHAR(40) NOT NULL,
    customer_email VARCHAR(254) NULL,

    requested_date DATE NOT NULL,
    requested_time TIME NOT NULL,

    delivery_address VARCHAR(500) NOT NULL,
    delivery_reference VARCHAR(500) NULL,
    delivery_latitude DECIMAL(10, 7) NULL,
    delivery_longitude DECIMAL(10, 7) NULL,
    delivery_place_id VARCHAR(255) NULL,
    delivery_zone_id BIGINT UNSIGNED NULL,
    delivery_validation_status VARCHAR(30) NOT NULL DEFAULT 'pending',

    notes TEXT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'pending',

    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
        ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE KEY uq_customer_requests_code (request_code),
    KEY idx_customer_requests_status_created (status, created_at),
    KEY idx_customer_requests_date_status (requested_date, status),
    KEY idx_customer_requests_delivery_zone (delivery_zone_id),

    CONSTRAINT chk_customer_requests_code
        CHECK (CHAR_LENGTH(TRIM(request_code)) > 0),

    CONSTRAINT chk_customer_requests_customer_name
        CHECK (CHAR_LENGTH(TRIM(customer_name)) > 0),

    CONSTRAINT chk_customer_requests_phone
        CHECK (CHAR_LENGTH(TRIM(customer_phone)) > 0),

    CONSTRAINT chk_customer_requests_delivery_address
        CHECK (CHAR_LENGTH(TRIM(delivery_address)) > 0),

    CONSTRAINT chk_customer_requests_status
        CHECK (status IN ('pending', 'reviewing', 'confirmed', 'rejected', 'cancelled')),

    CONSTRAINT chk_customer_requests_delivery_validation
        CHECK (
            delivery_validation_status IN (
                'pending',
                'valid',
                'outside_zone',
                'not_configured',
                'manual_review'
            )
        ),

    CONSTRAINT chk_customer_requests_latitude
        CHECK (
            delivery_latitude IS NULL
            OR delivery_latitude BETWEEN -90 AND 90
        ),

    CONSTRAINT chk_customer_requests_longitude
        CHECK (
            delivery_longitude IS NULL
            OR delivery_longitude BETWEEN -180 AND 180
        ),

    CONSTRAINT chk_customer_requests_coordinates_pair
        CHECK (
            (delivery_latitude IS NULL AND delivery_longitude IS NULL)
            OR
            (delivery_latitude IS NOT NULL AND delivery_longitude IS NOT NULL)
        )
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE request_items (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    request_id BIGINT UNSIGNED NOT NULL,
    product_id BIGINT UNSIGNED NULL,
    product_name_snapshot VARCHAR(180) NOT NULL,
    quantity INT UNSIGNED NOT NULL,
    notes TEXT NULL,

    PRIMARY KEY (id),
    KEY idx_request_items_request (request_id),
    KEY idx_request_items_product (product_id),

    CONSTRAINT fk_request_items_request
        FOREIGN KEY (request_id)
        REFERENCES customer_requests (id)
        ON UPDATE RESTRICT
        ON DELETE CASCADE,

    CONSTRAINT fk_request_items_product
        FOREIGN KEY (product_id)
        REFERENCES products (id)
        ON UPDATE RESTRICT
        ON DELETE SET NULL,

    CONSTRAINT chk_request_items_product_name
        CHECK (CHAR_LENGTH(TRIM(product_name_snapshot)) > 0),

    CONSTRAINT chk_request_items_quantity
        CHECK (quantity > 0)
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE request_item_options (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    request_item_id BIGINT UNSIGNED NOT NULL,
    option_name_snapshot VARCHAR(120) NOT NULL,
    option_value_snapshot VARCHAR(180) NOT NULL,

    PRIMARY KEY (id),
    KEY idx_request_item_options_item (request_item_id),

    CONSTRAINT fk_request_item_options_item
        FOREIGN KEY (request_item_id)
        REFERENCES request_items (id)
        ON UPDATE RESTRICT
        ON DELETE CASCADE,

    CONSTRAINT chk_request_item_options_name
        CHECK (CHAR_LENGTH(TRIM(option_name_snapshot)) > 0),

    CONSTRAINT chk_request_item_options_value
        CHECK (CHAR_LENGTH(TRIM(option_value_snapshot)) > 0)
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE request_item_bocaditos (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    request_item_id BIGINT UNSIGNED NOT NULL,
    bocadito_type_id BIGINT UNSIGNED NULL,
    type_name_snapshot VARCHAR(120) NOT NULL,
    classification_snapshot VARCHAR(10) NOT NULL,
    quantity INT UNSIGNED NOT NULL,

    PRIMARY KEY (id),
    KEY idx_request_item_bocaditos_item (request_item_id),
    KEY idx_request_item_bocaditos_type (bocadito_type_id),

    CONSTRAINT fk_request_item_bocaditos_item
        FOREIGN KEY (request_item_id)
        REFERENCES request_items (id)
        ON UPDATE RESTRICT
        ON DELETE CASCADE,

    CONSTRAINT fk_request_item_bocaditos_type
        FOREIGN KEY (bocadito_type_id)
        REFERENCES bocadito_types (id)
        ON UPDATE RESTRICT
        ON DELETE SET NULL,

    CONSTRAINT chk_request_item_bocaditos_name
        CHECK (CHAR_LENGTH(TRIM(type_name_snapshot)) > 0),

    CONSTRAINT chk_request_item_bocaditos_classification
        CHECK (classification_snapshot IN ('salados', 'dulces')),

    CONSTRAINT chk_request_item_bocaditos_quantity
        CHECK (quantity > 0)
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;
