-- =============================================
-- ORDER SERVICE DATABASE SCHEMA (Simplified)
-- =============================================
-- Database for Order Management Microservice
-- Handles basic order processing and tracking

CREATE DATABASE IF NOT EXISTS order_service;
USE order_service;

-- =============================================
-- ORDERS TABLE (Simplified)
-- =============================================
CREATE TABLE orders (
    id VARCHAR(255) NOT NULL PRIMARY KEY,
    order_number VARCHAR(50) NOT NULL UNIQUE,
    
    -- Customer information
    customer_user_id VARCHAR(255), -- Reference to user_service.users (NULL for guest)
    customer_email VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20),
    customer_name VARCHAR(255) NOT NULL,
    
    -- Event information (denormalized for performance)
    event_id VARCHAR(255) NOT NULL, -- Reference to event_service.events
    event_title VARCHAR(255) NOT NULL,
    event_date TIMESTAMP NOT NULL,
    session_id VARCHAR(255), -- Reference to event_service.event_sessions
    
    -- Ticket information (single ticket type per order)
    ticket_type_id VARCHAR(255) NOT NULL, -- Reference to ticket_service.ticket_types
    ticket_type_name VARCHAR(255) NOT NULL,
    unit_price DECIMAL(15, 2) NOT NULL,
    quantity INT NOT NULL,
    
    -- Pricing calculation
    subtotal DECIMAL(15, 2) NOT NULL, -- unit_price * quantity
    discount_amount DECIMAL(15, 2) DEFAULT 0,
    total_amount DECIMAL(15, 2) NOT NULL, -- subtotal - discount_amount
    currency VARCHAR(3) DEFAULT 'VND',
    
    -- Order status
    status ENUM('PENDING', 'CONFIRMED', 'PAID', 'COMPLETED', 'CANCELLED', 'REFUNDED') DEFAULT 'PENDING',
    -- PENDING: Vừa tạo, chờ thanh toán
    -- CONFIRMED: Đã xác nhận thông tin (có thể chưa thanh toán)
    -- PAID: Đã thanh toán thành công
    -- COMPLETED: Hoàn tất (đã tham dự sự kiện)
    -- CANCELLED: Đã hủy
    -- REFUNDED: Đã hoàn tiền
    
    -- Payment information (could be moved to payment_service later)
    payment_method ENUM('VNPAY', 'MOMO', 'ZALOPAY', 'BANK_TRANSFER'),
    payment_status ENUM('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED') DEFAULT 'PENDING',
    payment_reference VARCHAR(255), -- Reference to payment_service.payments
    
    -- Additional info
    notes TEXT, -- Special requests, delivery notes, etc.
    
    -- Timing
    expires_at TIMESTAMP, -- Payment expiry time
    paid_at TIMESTAMP NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Indexes for performance
    INDEX idx_order_number (order_number),
    INDEX idx_customer_user_id (customer_user_id),
    INDEX idx_customer_email (customer_email),
    INDEX idx_event_id (event_id),
    INDEX idx_session_id (session_id),
    INDEX idx_ticket_type_id (ticket_type_id),
    INDEX idx_status (status),
    INDEX idx_payment_status (payment_status),
    INDEX idx_created_at (created_at),
    INDEX idx_event_date (event_date)
);
    
-- =============================================
-- ORDER_REFUNDS TABLE -- Optional -- để sau 
-- =============================================
CREATE TABLE order_refunds (
    id VARCHAR(255) NOT NULL PRIMARY KEY,
    order_id VARCHAR(255) NOT NULL,

    refund_amount DECIMAL(15, 2) NOT NULL,
    refund_reason VARCHAR(255),
    
    status ENUM('PENDING', 'COMPLETED', 'REJECTED') DEFAULT 'PENDING',
    
    requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP NULL,
    
    FOREIGN KEY (order_id) REFERENCES orders(id),
    
    INDEX idx_order_id (order_id),
    INDEX idx_refund_number (refund_number),
    INDEX idx_status (status)
);
