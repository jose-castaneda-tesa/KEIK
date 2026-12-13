
CREATE TABLE contact_entries (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    contact_type VARCHAR(30) NOT NULL,
    label VARCHAR(120) NOT NULL,
    value VARCHAR(500) NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1,

    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
        ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    KEY idx_contact_entries_active_order
        (is_active, sort_order),
    KEY idx_contact_entries_type
        (contact_type, is_active),

    CONSTRAINT chk_contact_entries_type
        CHECK (
            contact_type IN (
                'whatsapp',
                'phone',
                'email',
                'address',
                'instagram',
                'facebook',
                'tiktok',
                'website',
                'other'
            )
        ),

    CONSTRAINT chk_contact_entries_label
        CHECK (CHAR_LENGTH(TRIM(label)) > 0),

    CONSTRAINT chk_contact_entries_value
        CHECK (CHAR_LENGTH(TRIM(value)) > 0),

    CONSTRAINT chk_contact_entries_active
        CHECK (is_active IN (0, 1))
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;
