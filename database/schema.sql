-- =====================================================
-- HỆ THỐNG QUẢN LÝ BÃI XE THÔNG MINH - DATABASE SCHEMA
-- =====================================================

CREATE DATABASE IF NOT EXISTS parking_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE parking_db;

-- -----------------------------------------------------
-- Bảng users (Người dùng hệ thống)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    username   VARCHAR(50)  NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    role       ENUM('ADMIN','STAFF','CUSTOMER') NOT NULL DEFAULT 'STAFF',
    full_name  VARCHAR(100) NOT NULL,
    email      VARCHAR(100) NULL,
    phone      VARCHAR(20)  NULL,
    active     TINYINT(1)   NOT NULL DEFAULT 1,
    created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_username (username),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Bảng cards (Thẻ xe)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS cards (
    id         BIGINT      NOT NULL AUTO_INCREMENT,
    card_code  VARCHAR(50) NOT NULL UNIQUE,
    status     ENUM('ACTIVE','LOCKED') NOT NULL DEFAULT 'ACTIVE',
    user_id    BIGINT      NULL COMMENT 'Liên kết với user nếu là vé tháng',
    created_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_card_code (card_code),
    INDEX idx_status (status),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Bảng vehicles (Phương tiện)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS vehicles (
    id            BIGINT      NOT NULL AUTO_INCREMENT,
    license_plate VARCHAR(20) NOT NULL UNIQUE,
    vehicle_type  ENUM('CAR','MOTORBIKE') NOT NULL,
    brand         VARCHAR(50) NULL,
    owner_name    VARCHAR(100) NULL,
    phone         VARCHAR(20)  NULL,
    user_id       BIGINT      NULL,
    created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_license_plate (license_plate),
    INDEX idx_vehicle_type (vehicle_type),
    INDEX idx_vehicle_user_id (user_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Bảng parking_slots (Chỗ đỗ xe ô tô)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS parking_slots (
    id                 BIGINT      NOT NULL AUTO_INCREMENT,
    slot_number        VARCHAR(10) NOT NULL UNIQUE,
    status             ENUM('AVAILABLE','RESERVED','OCCUPIED') NOT NULL DEFAULT 'AVAILABLE',
    reserved_by_user_id BIGINT     NULL,
    session_id         BIGINT      NULL,
    created_at         DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_slot_number (slot_number),
    INDEX idx_slot_status (status),
    INDEX idx_reserved_by_user_id (reserved_by_user_id),
    FOREIGN KEY (reserved_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (session_id) REFERENCES parking_sessions(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Bảng pricing (Bảng giá)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS pricing (
    id                  BIGINT        NOT NULL AUTO_INCREMENT,
    vehicle_type        ENUM('CAR','MOTORBIKE') NOT NULL UNIQUE,
    rate_per_hour_day   DECIMAL(10,0) NOT NULL COMMENT 'Giá ban ngày (6h-22h) / giờ',
    rate_per_hour_night DECIMAL(10,0) NOT NULL COMMENT 'Giá ban đêm (22h-6h) / giờ',
    description         VARCHAR(255)  NULL,
    updated_at          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by          BIGINT        NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Bảng parking_sessions (Phiên đỗ xe)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS parking_sessions (
    id               BIGINT        NOT NULL AUTO_INCREMENT,
    card_id          BIGINT        NULL,
    vehicle_id       BIGINT        NOT NULL,
    entry_time       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    exit_time        DATETIME      NULL,
    entry_image_path VARCHAR(500)  NULL,
    exit_image_path  VARCHAR(500)  NULL,
    total_fee        DECIMAL(10,0) NULL,
    status           ENUM('IN','OUT') NOT NULL DEFAULT 'IN',
    staff_entry_id   BIGINT        NULL,
    staff_exit_id    BIGINT        NULL,
    PRIMARY KEY (id),
    INDEX idx_status (status),
    INDEX idx_entry_time (entry_time),
    INDEX idx_vehicle_id (vehicle_id),
    INDEX idx_card_id (card_id),
    FOREIGN KEY (card_id) REFERENCES cards(id) ON DELETE SET NULL,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
    FOREIGN KEY (staff_entry_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (staff_exit_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Bảng audit_logs (Nhật ký thao tác)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    user_id    BIGINT       NULL,
    action     VARCHAR(100) NOT NULL,
    details    TEXT         NULL,
    ip_address VARCHAR(45)  NULL,
    timestamp  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_user_id (user_id),
    INDEX idx_timestamp (timestamp),
    INDEX idx_action (action),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
