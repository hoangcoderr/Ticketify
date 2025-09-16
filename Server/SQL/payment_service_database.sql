-- =============================================
-- PAYMENT SERVICE DATABASE SCHEMA (Simplified)
-- =============================================
-- Database for Payment Processing Microservice
-- Handles basic payment processing for Vietnamese market

CREATE DATABASE IF NOT EXISTS payment_service;
USE payment_service;

-- =============================================
-- PAYMENT_PROVIDERS TABLE (Simplified)
-- =============================================
CREATE TABLE payment_providers (
    id VARCHAR(255) NOT NULL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    provider_type ENUM('VNPAY', 'MOMO', 'ZALOPAY', 'BANK_TRANSFER', 'CASH') NOT NULL,
    
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_provider_type (provider_type),
    INDEX idx_active (is_active),
    INDEX idx_sort_order (sort_order)
);

-- =============================================
-- PAYMENTS TABLE
-- =============================================
CREATE TABLE payments (
    id VARCHAR(255) NOT NULL PRIMARY KEY,
    payment_reference VARCHAR(100) NOT NULL UNIQUE,
    
    -- Order reference
    order_id VARCHAR(255) NOT NULL, -- Reference to order_service.orders
    order_number VARCHAR(50) NOT NULL,
    
    -- Customer information
    customer_user_id VARCHAR(255), -- Reference to user_service.users
    customer_email VARCHAR(255) NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    
    -- Payment details
    provider_id VARCHAR(255) NOT NULL,
    
    -- Amount information
    amount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'VND',
    
    -- Status tracking
    status ENUM('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED') DEFAULT 'PENDING',
    
    -- Timing
    completed_at TIMESTAMP NULL,
    failed_at TIMESTAMP NULL,
    
    -- Failure information
    failure_message TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (provider_id) REFERENCES payment_providers(id),
    
    INDEX idx_payment_reference (payment_reference),
    INDEX idx_order_id (order_id),
    INDEX idx_order_number (order_number),
    INDEX idx_customer_user_id (customer_user_id),
    INDEX idx_status (status),
    INDEX idx_provider_transaction_id (provider_transaction_id),
    INDEX idx_created_at (created_at)
);

-- =============================================
-- REFUNDS TABLE
-- =============================================
CREATE TABLE refunds (
    id VARCHAR(255) NOT NULL PRIMARY KEY,
    refund_reference VARCHAR(100) NOT NULL UNIQUE,
    
    payment_id VARCHAR(255) NOT NULL,
    order_id VARCHAR(255) NOT NULL, -- Reference to order_service.orders
    
    refund_amount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'VND',
    
    refund_reason VARCHAR(255),
    
    status ENUM('PENDING', 'COMPLETED', 'FAILED') DEFAULT 'PENDING',
    
    provider_refund_id VARCHAR(255),
    
    completed_at TIMESTAMP NULL,
    failed_at TIMESTAMP NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (payment_id) REFERENCES payments(id),
    
    INDEX idx_refund_reference (refund_reference),
    INDEX idx_payment_id (payment_id),
    INDEX idx_order_id (order_id),
    INDEX idx_status (status)
);

