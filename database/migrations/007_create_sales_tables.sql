
CREATE TABLE sales (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    sale_code VARCHAR(40) NOT NULL,
    request_id BIGINT UNSIGNED NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'confirmed',

    confirmed_at DATETIME(3) NOT NULL,
    cancelled_at DATETIME(3) NULL,

    confirmed_total DECIMAL(12, 2) NOT NULL,

    delivery_address_snapshot VARCHAR(500) NOT NULL,
    delivery_reference_snapshot VARCHAR(500) NULL,
    delivery_date_snapshot DATE NOT NULL,
    delivery_time_snapshot TIME NOT NULL,

    customer_name_snapshot VARCHAR(180) NOT NULL,
    customer_phone_snapshot VARCHAR(40) NOT NULL,

    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
        ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE KEY uq_sales_code (sale_code),
    UNIQUE KEY uq_sales_request (request_id),
    KEY idx_sales_status_confirmed (status, confirmed_at),

    CONSTRAINT fk_sales_request
        FOREIGN KEY (request_id)
        REFERENCES customer_requests (id)
        ON UPDATE RESTRICT
        ON DELETE RESTRICT,

    CONSTRAINT chk_sales_status
        CHECK (status IN ('confirmed', 'cancelled')),

    CONSTRAINT chk_sales_confirmed_total
        CHECK (confirmed_total >= 0),

    CONSTRAINT chk_sales_code
        CHECK (CHAR_LENGTH(TRIM(sale_code)) > 0),

    CONSTRAINT chk_sales_cancelled_at
        CHECK (
            (status = 'confirmed' AND cancelled_at IS NULL)
            OR
            (status = 'cancelled' AND cancelled_at IS NOT NULL)
        ),

    CONSTRAINT chk_sales_customer_name
        CHECK (CHAR_LENGTH(TRIM(customer_name_snapshot)) > 0),

    CONSTRAINT chk_sales_customer_phone
        CHECK (CHAR_LENGTH(TRIM(customer_phone_snapshot)) > 0),

    CONSTRAINT chk_sales_delivery_address
        CHECK (CHAR_LENGTH(TRIM(delivery_address_snapshot)) > 0)
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE sale_items (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    sale_id BIGINT UNSIGNED NOT NULL,
    product_id BIGINT UNSIGNED NULL,

    product_name_snapshot VARCHAR(180) NOT NULL,
    quantity INT UNSIGNED NOT NULL,

    unit_price DECIMAL(12, 2) NOT NULL,
    line_total DECIMAL(12, 2) NOT NULL,

    options_snapshot_json JSON NULL,

    PRIMARY KEY (id),
    KEY idx_sale_items_sale (sale_id),
    KEY idx_sale_items_product (product_id),

    CONSTRAINT fk_sale_items_sale
        FOREIGN KEY (sale_id)
        REFERENCES sales (id)
        ON UPDATE RESTRICT
        ON DELETE RESTRICT,

    CONSTRAINT fk_sale_items_product
        FOREIGN KEY (product_id)
        REFERENCES products (id)
        ON UPDATE RESTRICT
        ON DELETE SET NULL,

    CONSTRAINT chk_sale_items_product_name
        CHECK (CHAR_LENGTH(TRIM(product_name_snapshot)) > 0),

    CONSTRAINT chk_sale_items_quantity
        CHECK (quantity > 0),

    CONSTRAINT chk_sale_items_unit_price
        CHECK (unit_price >= 0),

    CONSTRAINT chk_sale_items_line_total
        CHECK (line_total >= 0)
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;
