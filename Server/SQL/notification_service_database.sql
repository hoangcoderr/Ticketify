-- =============================================
-- NOTIFICATION SERVICE DATABASE SCHEMA
-- =============================================
-- Database for Notification Management Microservice
-- Simplified version for basic notification needs

CREATE DATABASE IF NOT EXISTS notification_service;
USE notification_service;

-- =============================================
-- NOTIFICATION_TEMPLATES TABLE -- Mẫu thông báo
-- =============================================
CREATE TABLE notification_templates (
    id VARCHAR(255) AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    
    template_type ENUM('ORDER_CONFIRMATION', 'PAYMENT_SUCCESS', 'EVENT_REMINDER', 'WELCOME') NOT NULL,
    --ORDER_CONFIRMATION: Xác nhận đặt vé thành công
    --PAYMENT_SUCCESS: Thông báo thanh toán thành công
    --EVENT_REMINDER: Nhắc nhở sự kiện sắp diễn ra
    --WELCOME: Thông báo chào mừng người dùng mới

    -- Template content
    subject VARCHAR(500), -- For email
    message TEXT NOT NULL, -- Main content
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_template_code (template_code),
    INDEX idx_template_type (template_type),
    INDEX idx_channel (channel)
);

-- =============================================
-- NOTIFICATIONS TABLE Thông báo đã gửi
-- =============================================
CREATE TABLE notifications (
    id VARCHAR(255) AUTO_INCREMENT PRIMARY KEY,
    
    -- Template reference
    template_code VARCHAR(100), -- Reference to notification_templates
    
    notification_type ENUM('ORDER_CONFIRMATION', 'PAYMENT_SUCCESS', 'EVENT_REMINDER', 'WELCOME') NOT NULL,
    
    -- Recipient information
    recipient_email VARCHAR(255),
    recipient_phone VARCHAR(20),
    recipient_name VARCHAR(255),
    
    -- Related entities
    event_id VARCHAR(255), -- Reference to event_service.events
    order_id VARCHAR(255), -- Reference to order_service.orders
    user_id VARCHAR(255), -- Reference to user_service.users
    
    -- Content
    subject VARCHAR(500),
    message TEXT NOT NULL,
    
    -- Status tracking
    status ENUM('PENDING', 'SENT', 'DELIVERED', 'FAILED') DEFAULT 'PENDING',
    
    -- Timing
    sent_at TIMESTAMP NULL,
    delivered_at TIMESTAMP NULL,
    failed_at TIMESTAMP NULL,
    
    -- Error information
    error_message TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_recipient_email (recipient_email),
    INDEX idx_recipient_phone (recipient_phone),
    INDEX idx_channel (channel),
    INDEX idx_status (status),
    INDEX idx_event_id (event_id),
    INDEX idx_order_id (order_id),
    INDEX idx_user_id (user_id)
);

-- =============================================
-- USER_NOTIFICATION_PREFERENCES TABLE (Simplified)
-- =============================================
CREATE TABLE user_notification_preferences (
    id VARCHAR(255) AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL UNIQUE, -- Reference to user_service.users
    
    -- Simple preferences
    email_enabled BOOLEAN DEFAULT TRUE,
    sms_enabled BOOLEAN DEFAULT TRUE,
    
    -- Notification types
    order_notifications BOOLEAN DEFAULT TRUE,
    event_reminders BOOLEAN DEFAULT TRUE,
    marketing_emails BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_user_id (user_id)
);
