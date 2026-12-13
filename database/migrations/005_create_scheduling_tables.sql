
CREATE TABLE schedule_settings (
    id TINYINT UNSIGNED NOT NULL DEFAULT 1,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    interval_minutes SMALLINT UNSIGNED NOT NULL,
    minimum_advance_days SMALLINT UNSIGNED NOT NULL DEFAULT 2,
    general_daily_limit INT UNSIGNED NOT NULL DEFAULT 0,
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
        ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),

    CONSTRAINT chk_schedule_settings_singleton
        CHECK (id = 1),

    CONSTRAINT chk_schedule_settings_time_range
        CHECK (end_time > start_time),

    CONSTRAINT chk_schedule_settings_interval
        CHECK (interval_minutes > 0),

    CONSTRAINT chk_schedule_settings_advance
        CHECK (minimum_advance_days >= 0)
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE blocked_dates (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    blocked_date DATE NOT NULL,
    reason VARCHAR(255) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE KEY uq_blocked_dates_date (blocked_date)
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE blocked_slots (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    blocked_date DATE NOT NULL,
    start_time TIME NOT NULL,
    reason VARCHAR(255) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE KEY uq_blocked_slots_date_time (blocked_date, start_time),
    KEY idx_blocked_slots_date (blocked_date)
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE daily_capacity_overrides (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    capacity_date DATE NOT NULL,
    maximum_confirmed_orders INT UNSIGNED NOT NULL,
    reason VARCHAR(255) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
        ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE KEY uq_daily_capacity_overrides_date (capacity_date)
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


CREATE TABLE daily_capacity_usage (
    capacity_date DATE NOT NULL,
    confirmed_count INT UNSIGNED NOT NULL DEFAULT 0,
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
        ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (capacity_date),

    CONSTRAINT chk_daily_capacity_usage_count
        CHECK (confirmed_count >= 0)
)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;

-- Configuracion inicial del calendario KEIK.
INSERT INTO schedule_settings (
    id,
    start_time,
    end_time,
    interval_minutes,
    minimum_advance_days,
    general_daily_limit
)
VALUES (
    1,
    '07:00:00',
    '20:00:00',
    10,
    2,
    0
);
