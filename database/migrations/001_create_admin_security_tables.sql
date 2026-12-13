
CREATE TABLE admin_users (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    username VARCHAR(80) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
        ON UPDATE CURRENT_TIMESTAMP(3),
    last_login_at DATETIME(3) NULL,

    PRIMARY KEY (id),
    UNIQUE KEY uq_admin_users_username (username),

    CONSTRAINT chk_admin_users_username
        CHECK (CHAR_LENGTH(TRIM(username)) > 0),

    CONSTRAINT chk_admin_users_password_hash
        CHECK (CHAR_LENGTH(password_hash) > 0),

    CONSTRAINT chk_admin_users_is_active
        CHECK (is_active IN (0, 1))
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE admin_sessions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    admin_user_id BIGINT UNSIGNED NOT NULL,
    token_hash CHAR(64) NOT NULL,
    expires_at DATETIME(3) NOT NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    revoked_at DATETIME(3) NULL,

    PRIMARY KEY (id),
    UNIQUE KEY uq_admin_sessions_token_hash (token_hash),
    KEY idx_admin_sessions_user_expiry (admin_user_id, expires_at),

    CONSTRAINT fk_admin_sessions_user
        FOREIGN KEY (admin_user_id)
        REFERENCES admin_users (id)
        ON UPDATE RESTRICT
        ON DELETE CASCADE,

    CONSTRAINT chk_admin_sessions_token_hash
        CHECK (token_hash REGEXP '^[a-f0-9]{64}$'),

    CONSTRAINT chk_admin_sessions_expiration
        CHECK (expires_at > created_at),

    CONSTRAINT chk_admin_sessions_revocation
        CHECK (revoked_at IS NULL OR revoked_at >= created_at)
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE audit_logs (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    admin_user_id BIGINT UNSIGNED NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id BIGINT UNSIGNED NULL,
    details_json JSON NULL,
    ip_address VARCHAR(45) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    KEY idx_audit_logs_admin_created (admin_user_id, created_at),
    KEY idx_audit_logs_entity (entity_type, entity_id),
    KEY idx_audit_logs_created (created_at),

    CONSTRAINT fk_audit_logs_admin
        FOREIGN KEY (admin_user_id)
        REFERENCES admin_users (id)
        ON UPDATE RESTRICT
        ON DELETE SET NULL,

    CONSTRAINT chk_audit_logs_action
        CHECK (CHAR_LENGTH(TRIM(action)) > 0),

    CONSTRAINT chk_audit_logs_entity_type
        CHECK (CHAR_LENGTH(TRIM(entity_type)) > 0)
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;
