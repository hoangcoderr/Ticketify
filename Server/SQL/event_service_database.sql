DROP DATABASE IF EXISTS event_service;
CREATE DATABASE event_service;
USE event_service;

SET FOREIGN_KEY_CHECKS = 0;

-- =============================================
-- 1️⃣ ORGANIZERS TABLE
-- =============================================
CREATE TABLE organizers (
                            id VARCHAR(255) NOT NULL,
                            user_id VARCHAR(255) NOT NULL,
                            organizer_name VARCHAR(255) NOT NULL,
                            organizer_description VARCHAR(255) NULL DEFAULT NULL,
                            organizer_logo_url VARCHAR(500) NULL DEFAULT NULL,
                            contact_email VARCHAR(255) NOT NULL,
                            contact_phone VARCHAR(20) NULL DEFAULT NULL,
                            bank_account_holder VARCHAR(255) NULL DEFAULT NULL,
                            bank_account_number VARCHAR(50) NULL DEFAULT NULL,
                            bank_name VARCHAR(255) NULL DEFAULT NULL,
                            bank_branch VARCHAR(255) NULL DEFAULT NULL,
                            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                            PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- =============================================
-- 2️⃣ VENUES TABLE
-- =============================================
CREATE TABLE venues (
                        id VARCHAR(255) NOT NULL,
                        name VARCHAR(255) NOT NULL,
                        description TEXT NULL,
                        venue_name VARCHAR(255) NOT NULL,
                        province VARCHAR(100) NOT NULL,
                        district VARCHAR(100) NOT NULL,
                        ward VARCHAR(100) NOT NULL,
                        street_address VARCHAR(255) NOT NULL,
                        full_address TEXT GENERATED ALWAYS AS (
                            CONCAT(street_address, ', ', ward, ', ', district, ', ', province)
                            ) STORED,
                        latitude DECIMAL(10,8) NULL DEFAULT NULL,
                        longitude DECIMAL(11,8) NULL DEFAULT NULL,
                        is_active TINYINT(1) NULL DEFAULT 1,
                        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                        PRIMARY KEY (id),
                        INDEX idx_province (province),
                        INDEX idx_district (district),
                        INDEX idx_active (is_active),
                        INDEX idx_location (latitude, longitude)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- =============================================
-- 3️⃣ CATEGORIES TABLE
-- =============================================
CREATE TABLE categories (
                            id VARCHAR(255) NOT NULL,
                            name VARCHAR(255) NOT NULL,
                            is_active TINYINT(1) NULL DEFAULT 1,
                            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                            PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- =============================================
-- 4️⃣ EVENTS TABLE
-- =============================================
CREATE TABLE events (
                        id VARCHAR(255) NOT NULL,
                        title VARCHAR(255) NOT NULL,
                        description TEXT NULL,
                        category_id VARCHAR(255) NOT NULL,
                        venue_id VARCHAR(255) NOT NULL,
                        organizer_id VARCHAR(255) NOT NULL,
                        main_image_url VARCHAR(255) NULL DEFAULT NULL,
                        confirmation_message TEXT NULL,
                        status VARCHAR(255) NOT NULL,
                        cancellation_reason VARCHAR(255) NULL DEFAULT NULL,
                        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                        published_at TIMESTAMP NULL DEFAULT NULL,
                        PRIMARY KEY (id),
                        INDEX category_id (category_id),
                        INDEX venue_id (venue_id),
                        INDEX organizer_id (organizer_id),
                        CONSTRAINT fk_event_category FOREIGN KEY (category_id) REFERENCES categories (id)
                            ON DELETE RESTRICT ON UPDATE RESTRICT,
                        CONSTRAINT fk_event_venue FOREIGN KEY (venue_id) REFERENCES venues (id)
                            ON DELETE RESTRICT ON UPDATE RESTRICT,
                        CONSTRAINT fk_event_organizer FOREIGN KEY (organizer_id) REFERENCES organizers (id)
                            ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- =============================================
-- 5️⃣ EVENT_SESSIONS TABLE
-- =============================================
CREATE TABLE event_sessions (
                                id VARCHAR(255) NOT NULL,
                                event_id VARCHAR(255) NOT NULL,
                                event_name VARCHAR(255),
                                session_name VARCHAR(255) NOT NULL,
                                start_datetime DATETIME NOT NULL,
                                end_datetime DATETIME NOT NULL,
                                sale_start_datetime DATETIME NOT NULL,
                                sale_end_datetime DATETIME NOT NULL,
                                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                                PRIMARY KEY (id),
                                INDEX idx_event_id (event_id),
                                INDEX idx_start_datetime (start_datetime),
                                INDEX idx_sale_period (sale_start_datetime, sale_end_datetime),
                                CONSTRAINT fk_session_event FOREIGN KEY (event_id) REFERENCES events (id)
                                    ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- =============================================
-- 6️⃣ EVENT_IMAGES TABLE
-- =============================================
CREATE TABLE event_images (
                              id VARCHAR(255) NOT NULL,
                              event_id VARCHAR(255) NOT NULL,
                              image_url VARCHAR(255) NULL DEFAULT NULL,
                              uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                              PRIMARY KEY (id),
                              INDEX idx_event_id (event_id),
                              CONSTRAINT fk_image_event FOREIGN KEY (event_id) REFERENCES events (id)
                                  ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

SET FOREIGN_KEY_CHECKS = 1;
