
CREATE TABLE schema_migrations (
    version VARCHAR(20) NOT NULL,
    migration_name VARCHAR(150) NOT NULL,
    checksum CHAR(64) NOT NULL,
    executed_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (version),
    UNIQUE KEY uq_schema_migrations_name (migration_name),

    CONSTRAINT chk_schema_migrations_version
        CHECK (CHAR_LENGTH(version) > 0),

    CONSTRAINT chk_schema_migrations_checksum
        CHECK (checksum REGEXP '^[a-f0-9]{64}$')
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;
