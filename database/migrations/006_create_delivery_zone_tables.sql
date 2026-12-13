
CREATE TABLE delivery_zones (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    validation_enabled TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
        ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE KEY uq_delivery_zones_name (name),

    CONSTRAINT chk_delivery_zones_name
        CHECK (CHAR_LENGTH(TRIM(name)) > 0),

    CONSTRAINT chk_delivery_zones_active
        CHECK (is_active IN (0, 1)),

    CONSTRAINT chk_delivery_zones_validation
        CHECK (validation_enabled IN (0, 1))
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE delivery_zone_vertices (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    delivery_zone_id BIGINT UNSIGNED NOT NULL,
    sequence_number INT UNSIGNED NOT NULL,
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,

    PRIMARY KEY (id),
    UNIQUE KEY uq_delivery_zone_vertices_sequence
        (delivery_zone_id, sequence_number),

    CONSTRAINT fk_delivery_zone_vertices_zone
        FOREIGN KEY (delivery_zone_id)
        REFERENCES delivery_zones (id)
        ON UPDATE RESTRICT
        ON DELETE CASCADE,

    CONSTRAINT chk_delivery_zone_vertices_sequence
        CHECK (sequence_number > 0),

    CONSTRAINT chk_delivery_zone_vertices_latitude
        CHECK (latitude BETWEEN -90 AND 90),

    CONSTRAINT chk_delivery_zone_vertices_longitude
        CHECK (longitude BETWEEN -180 AND 180)
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


ALTER TABLE customer_requests
    ADD CONSTRAINT fk_customer_requests_delivery_zone
    FOREIGN KEY (delivery_zone_id)
    REFERENCES delivery_zones (id)
    ON UPDATE RESTRICT
    ON DELETE SET NULL;
