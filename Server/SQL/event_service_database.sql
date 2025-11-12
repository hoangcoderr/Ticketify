SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =============================================
-- 1. EVENT SERVICE
-- =============================================
DROP DATABASE IF EXISTS event_service;
CREATE DATABASE event_service;
USE event_service;

-- Khớp với OrganizerEntity
CREATE TABLE organizers (
                            id VARCHAR(255) NOT NULL PRIMARY KEY,
                            user_id VARCHAR(255) NOT NULL,
                            organizer_name VARCHAR(255) NOT NULL,
                            organizer_description TEXT NULL,
                            organizer_logo_url VARCHAR(500) NULL,
                            contact_email VARCHAR(255) NOT NULL,
                            contact_phone VARCHAR(20) NULL,
                            bank_account_holder VARCHAR(255) NULL,
                            bank_account_number VARCHAR(50) NULL,
                            bank_name VARCHAR(255) NULL,
                            bank_branch VARCHAR(255) NULL,
                            created_at DATETIME NOT NULL,
                            updated_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Table structure for categories
-- ----------------------------
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories`  (
                               `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
                               `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
                               `is_active` tinyint(1) NULL DEFAULT 1,
                               `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
                               `updated_at` timestamp ,
                               PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- Khớp với VenueEntity (đã sửa full_address)
CREATE TABLE venues (
                        id VARCHAR(255) NOT NULL PRIMARY KEY,
                        name VARCHAR(255) NOT NULL,
                        description TEXT NULL,
                        venue_name VARCHAR(255) NOT NULL,
                        province VARCHAR(100) NOT NULL,
                        district VARCHAR(100) NOT NULL,
                        ward VARCHAR(100) NOT NULL,
                        street_address VARCHAR(255) NOT NULL,
                        full_address TEXT NULL,
                        latitude DECIMAL(10, 8) NULL,
                        longitude DECIMAL(11, 8) NULL,
                        is_active BOOLEAN NULL DEFAULT TRUE,
                        created_at DATETIME NOT NULL,
                        updated_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Khớp với EventEntity
CREATE TABLE events (
                        id VARCHAR(255) NOT NULL PRIMARY KEY,
                        title VARCHAR(255) NOT NULL,
                        description TEXT NULL,
                        category_id VARCHAR(255) NOT NULL,
                        venue_id VARCHAR(255) NOT NULL,
                        organizer_id VARCHAR(255) NOT NULL,
                        main_image_url VARCHAR(255) NULL,
                        confirmation_message TEXT NULL,
                        status ENUM('DRAFT', 'PENDING_REVIEW', 'REJECTED', 'PUBLISHED', 'CANCELLED', 'COMPLETED', 'POSTPONED') NOT NULL,
                        cancellation_reason VARCHAR(255) NULL,
                        created_at DATETIME NOT NULL,
                        updated_at DATETIME NULL,
                        published_at DATETIME NULL,
                        last_session_end DATETIME NULL DEFAULT NULL,
                        is_featured BOOLEAN NOT NULL DEFAULT FALSE
    -- Lưu ý: Không thêm khóa ngoại vì chúng không được định nghĩa trong Entity
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE INDEX `idx_featured_status`
    ON `events` (`is_featured`, `status`);

-- 2. Tạo bảng mới để log lượt xem
CREATE TABLE `event_view_logs` (
                                   `id` BIGINT NOT NULL AUTO_INCREMENT,
                                   `event_id` VARCHAR(255) NOT NULL,
                                   `viewed_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                   PRIMARY KEY (`id`),
                                   INDEX `idx_event_id_viewed_at` (`event_id` ASC, `viewed_at` ASC)
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci;

-- Khớp với EventSessionEntity
CREATE TABLE event_sessions (
                                id VARCHAR(255) NOT NULL PRIMARY KEY,
                                event_id VARCHAR(255) NOT NULL,
                                event_name VARCHAR(255) NULL,
                                session_name VARCHAR(255) NOT NULL,
                                start_datetime DATETIME NOT NULL,
                                end_datetime DATETIME NOT NULL,
                                sale_start_datetime DATETIME NOT NULL,
                                sale_end_datetime DATETIME NOT NULL,
                                created_at DATETIME NOT NULL,
                                updated_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Khớp với EventImageEntity
CREATE TABLE event_images (
                              id VARCHAR(255) NOT NULL PRIMARY KEY,
                              event_id VARCHAR(255) NOT NULL,
                              image_url VARCHAR(255) NOT NULL,
                              uploaded_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;