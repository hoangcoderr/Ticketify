-- =============================================
-- EVENT SERVICE DATABASE SCHEMA
-- =============================================
-- Database for Event Management Microservice
-- Handles event creation, venue management, and event categorization

CREATE DATABASE IF NOT EXISTS event_service;
USE event_service;

-- =============================================
-- CATEGORIES TABLE
-- =============================================
CREATE TABLE categories (
    -- Using string IDs (UUID) here so AUTO_INCREMENT is not valid for VARCHAR.
    id VARCHAR(255) NOT NULL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =============================================
-- VENUES TABLE
-- =============================================
CREATE TABLE venues (
    id VARCHAR(255) NOT NULL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    -- Địa chỉ chi tiết theo yêu cầu ban tổ chức
    venue_name VARCHAR(255) NOT NULL, -- Tên địa điểm
    province VARCHAR(100) NOT NULL, -- Tỉnh/thành
    district VARCHAR(100) NOT NULL, -- Quận/huyện
    ward VARCHAR(100) NOT NULL, -- Phường/xã
    street_address VARCHAR(255) NOT NULL, -- Số nhà/đường
    full_address TEXT GENERATED ALWAYS AS (CONCAT(street_address, ', ', ward, ', ', district, ', ', province)) STORED,
    
    -- Tọa độ GPS
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),

    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_province (province),
    INDEX idx_district (district),
    INDEX idx_active (is_active),
    INDEX idx_location (latitude, longitude)
);

-- =============================================
-- ORGANIZERS TABLE (Ban tổ chức)
-- =============================================
CREATE TABLE organizers (
    id VARCHAR(255) NOT NULL PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL, -- Reference to user_service.users
    organizer_name VARCHAR(255) NOT NULL, -- Tên ban tổ chức
    organizer_description TEXT, -- Thông tin ban tổ chức
    organizer_logo_url VARCHAR(500), -- Logo ban tổ chức
    contact_email VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(20),
    
    -- Thông tin thanh toán
    bank_account_holder VARCHAR(255), -- Chủ tài khoản
    bank_account_number VARCHAR(50), -- Số tài khoản
    bank_name VARCHAR(255), -- Tên ngân hàng
    bank_branch VARCHAR(255), -- Chi nhánh
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =============================================
-- EVENTS TABLE
-- =============================================
CREATE TABLE events (
    id VARCHAR(255) PRIMARY KEY,
    title VARCHAR(255) NOT NULL, -- Tên sự kiện
    description TEXT, -- Thông tin sự kiện
    category_id VARCHAR(255) NOT NULL, -- Thể loại sự kiện
    venue_id VARCHAR(255) NOT NULL,
    organizer_id VARCHAR(255) NOT NULL, -- Reference to organizers table
    
    -- Ảnh sự kiện
    main_image_url VARCHAR(500), -- Ảnh chính
    
    -- Tin nhắn xác nhận
    confirmation_message TEXT, -- Tin nhắn xác nhận cho người tham gia
    
    -- Event status
    status ENUM('DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED', 'POSTPONED') DEFAULT 'DRAFT',
    cancellation_reason TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    published_at TIMESTAMP NULL,
    
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (venue_id) REFERENCES venues(id),
    FOREIGN KEY (organizer_id) REFERENCES organizers(id)
);

-- =============================================
-- EVENT_IMAGES TABLE (Các ảnh phụ)
-- =============================================
CREATE TABLE event_images (
    id VARCHAR(255) PRIMARY KEY,
    event_id VARCHAR(255) NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- =============================================
-- EVENT_SESSIONS TABLE (Các suất diễn)
-- =============================================
CREATE TABLE event_sessions (
    id VARCHAR(255) PRIMARY KEY,
    event_id VARCHAR(255) NOT NULL,
    session_name VARCHAR(255) NOT NULL, -- Tên suất diễn
    
    -- Thời gian suất diễn
    -- Use DATETIME instead of TIMESTAMP to avoid strict-mode default value issues on some MariaDB/MySQL versions
    start_datetime DATETIME NOT NULL, -- Thời gian bắt đầu
    end_datetime DATETIME NOT NULL, -- Thời gian kết thúc
    
    -- Thời gian bán vé cho suất diễn này
    sale_start_datetime DATETIME NOT NULL, -- Thời gian bắt đầu bán vé
    sale_end_datetime DATETIME NOT NULL, -- Thời gian kết thúc bán vé
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    INDEX idx_event_id (event_id),
    INDEX idx_start_datetime (start_datetime),
    INDEX idx_sale_period (sale_start_datetime, sale_end_datetime)
);
