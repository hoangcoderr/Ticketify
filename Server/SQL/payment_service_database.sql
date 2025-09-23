-- =============================================
-- PAYMENT SERVICE DATABASE SCHEMA (VNPay Only)
-- =============================================
-- Database for Payment Processing Microservice
-- Handles payment processing with VNPay integration only

CREATE DATABASE IF NOT EXISTS payment_service;
USE payment_service;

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
    customer_phone VARCHAR(20),
    
    -- Amount information
    amount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'VND',
    
    -- VNPay specific fields
    vnpay_txn_ref VARCHAR(100) NULL COMMENT 'VNPay TxnRef - unique payment reference',
    vnpay_transaction_no VARCHAR(50) NULL COMMENT 'VNPay transaction number từ response',
    vnpay_bank_code VARCHAR(20) NULL COMMENT 'Ngân hàng thanh toán',
    vnpay_card_type VARCHAR(20) NULL COMMENT 'Loại thẻ (ATM, QRCODE)',
    vnpay_payment_url TEXT NULL COMMENT 'VNPay payment URL để redirect user',
    vnpay_order_info TEXT NULL COMMENT 'Thông tin đơn hàng gửi VNPay',
    
    -- VNPay response
    vnpay_response_code VARCHAR(10) NULL COMMENT 'VNPay response code (00 = success)',
    vnpay_response_message TEXT NULL COMMENT 'VNPay response message',
    
    -- URLs
    return_url VARCHAR(500) NULL COMMENT 'URL sau khi thanh toán',
    cancel_url VARCHAR(500) NULL COMMENT 'URL khi hủy thanh toán',
    
    -- Status tracking
    status ENUM('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED', 'REFUNDED') DEFAULT 'PENDING',
    
    -- Timing
    expires_at TIMESTAMP NULL COMMENT 'Thời gian hết hạn payment (15 phút)',
    completed_at TIMESTAMP NULL,
    failed_at TIMESTAMP NULL,
    cancelled_at TIMESTAMP NULL,
    
    -- Failure information
    failure_code VARCHAR(20),
    failure_message TEXT,
    
    -- Additional info
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_payment_reference (payment_reference),
    INDEX idx_order_id (order_id),
    INDEX idx_order_number (order_number),
    INDEX idx_customer_user_id (customer_user_id),
    INDEX idx_status (status),
    INDEX idx_vnpay_txn_ref (vnpay_txn_ref),
    INDEX idx_vnpay_transaction_no (vnpay_transaction_no),
    INDEX idx_expires_at (expires_at),
    INDEX idx_created_at (created_at)
);

-- =============================================
-- VNPAY_IPN_LOGS TABLE
-- =============================================
CREATE TABLE vnpay_ipn_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    
    -- Transaction reference
    vnp_txn_ref VARCHAR(100),
    payment_id VARCHAR(255),
    
    -- Raw IPN data từ VNPay
    raw_parameters JSON NOT NULL COMMENT 'Tất cả parameters từ VNPay IPN',
    
    -- Key IPN fields
    vnp_response_code VARCHAR(10),
    vnp_transaction_status VARCHAR(10),
    vnp_transaction_no VARCHAR(50),
    vnp_amount BIGINT,
    vnp_bank_code VARCHAR(20),
    vnp_pay_date VARCHAR(14),
    
    -- Verification
    vnp_secure_hash VARCHAR(255),
    hash_verified BOOLEAN DEFAULT FALSE COMMENT 'Đã verify hash chưa',
    
    -- Processing status
    processing_status ENUM('RECEIVED', 'PROCESSING', 'PROCESSED', 'FAILED') DEFAULT 'RECEIVED',
    processing_result VARCHAR(10) COMMENT 'Response code gửi về VNPay (00=success)',
    processing_message TEXT,
    error_details TEXT,
    
    -- Request info
    client_ip VARCHAR(45),
    user_agent TEXT,
    
    -- Timing
    received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP NULL,
    
    INDEX idx_vnp_txn_ref (vnp_txn_ref),
    INDEX idx_payment_id (payment_id),
    INDEX idx_vnp_transaction_no (vnp_transaction_no),
    INDEX idx_processing_status (processing_status),
    INDEX idx_received_at (received_at),
    INDEX idx_hash_verified (hash_verified)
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
    refund_type ENUM('FULL', 'PARTIAL') DEFAULT 'FULL',
    
    status ENUM('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED') DEFAULT 'PENDING',
    
    -- VNPay refund specific
    vnpay_request_id VARCHAR(100) NULL COMMENT 'VNPay refund request ID',
    vnpay_response_code VARCHAR(10) NULL COMMENT 'VNPay refund response code',
    vnpay_response_message TEXT NULL COMMENT 'VNPay refund response message',
    vnpay_trans_no VARCHAR(50) NULL COMMENT 'VNPay refund transaction number',
    
    -- Requester info
    requested_by VARCHAR(255) COMMENT 'User ID who requested refund',
    approved_by VARCHAR(255) COMMENT 'Admin who approved refund',
    
    completed_at TIMESTAMP NULL,
    failed_at TIMESTAMP NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (payment_id) REFERENCES payments(id),
    
    INDEX idx_refund_reference (refund_reference),
    INDEX idx_payment_id (payment_id),
    INDEX idx_order_id (order_id),
    INDEX idx_status (status),
    INDEX idx_refund_type (refund_type),
    INDEX idx_vnpay_request_id (vnpay_request_id),
    INDEX idx_created_at (created_at)
);

-- =============================================
-- VNPAY_CONFIG TABLE
-- =============================================
CREATE TABLE vnpay_config (
    id VARCHAR(255) NOT NULL PRIMARY KEY,
    config_key VARCHAR(100) NOT NULL,
    config_value TEXT NOT NULL,
    description TEXT,
    is_encrypted BOOLEAN DEFAULT FALSE COMMENT 'Có mã hóa không (cho secret key)',
    environment ENUM('SANDBOX', 'PRODUCTION') DEFAULT 'SANDBOX',
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_config_env (config_key, environment),
    INDEX idx_config_key (config_key),
    INDEX idx_environment (environment)
);

-- =============================================
-- PAYMENT_ANALYTICS TABLE
-- =============================================
CREATE TABLE payment_analytics (
    id VARCHAR(255) NOT NULL PRIMARY KEY,
    date DATE NOT NULL,
    
    -- Transaction counts
    total_payments INT DEFAULT 0,
    successful_payments INT DEFAULT 0,
    failed_payments INT DEFAULT 0,
    cancelled_payments INT DEFAULT 0,
    
    -- Amount analytics
    total_amount DECIMAL(15, 2) DEFAULT 0,
    successful_amount DECIMAL(15, 2) DEFAULT 0,
    
    -- Refund analytics
    total_refunds INT DEFAULT 0,
    refund_amount DECIMAL(15, 2) DEFAULT 0,
    
    -- Performance metrics
    average_processing_time INT DEFAULT 0 COMMENT 'Average time in seconds',
    success_rate DECIMAL(5, 2) DEFAULT 0 COMMENT 'Success rate percentage',
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_date (date),
    INDEX idx_date (date)
);

-- =============================================
-- INSERT INITIAL DATA
-- =============================================

-- VNPay Configuration (Sandbox)
INSERT INTO vnpay_config (id, config_key, config_value, description, is_encrypted, environment) VALUES
('VNP_001', 'merchant_id', 'YOUR_MERCHANT_ID', 'VNPay Merchant ID', FALSE, 'SANDBOX'),
('VNP_002', 'secret_key', 'YOUR_SECRET_KEY', 'VNPay Secret Key', TRUE, 'SANDBOX'),
('VNP_003', 'payment_url', 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html', 'VNPay Payment URL', FALSE, 'SANDBOX'),
('VNP_004', 'api_url', 'https://sandbox.vnpayment.vn/merchant_webapi/api/transaction', 'VNPay API URL for refund', FALSE, 'SANDBOX'),
('VNP_005', 'return_url', 'http://localhost:3000/payment/return', 'Return URL sau thanh toán', FALSE, 'SANDBOX'),
('VNP_006', 'notify_url', 'http://localhost:8080/api/payments/vnpay/ipn', 'IPN URL', FALSE, 'SANDBOX'),
('VNP_007', 'timeout_minutes', '15', 'Thời gian timeout payment (phút)', FALSE, 'SANDBOX'),
('VNP_008', 'currency_code', 'VND', 'Đơn vị tiền tệ', FALSE, 'SANDBOX'),
('VNP_009', 'version', '2.1.0', 'VNPay API version', FALSE, 'SANDBOX'),
('VNP_010', 'locale', 'vn', 'Ngôn ngữ giao diện VNPay', FALSE, 'SANDBOX');

-- VNPay Configuration (Production) - Để trống, sẽ config sau
INSERT INTO vnpay_config (id, config_key, config_value, description, is_encrypted, environment) VALUES
('VNP_PROD_001', 'merchant_id', '', 'VNPay Merchant ID Production', FALSE, 'PRODUCTION'),
('VNP_PROD_002', 'secret_key', '', 'VNPay Secret Key Production', TRUE, 'PRODUCTION'),
('VNP_PROD_003', 'payment_url', 'https://vnpayment.vn/paymentv2/vpcpay.html', 'VNPay Payment URL Production', FALSE, 'PRODUCTION'),
('VNP_PROD_004', 'api_url', 'https://vnpayment.vn/merchant_webapi/api/transaction', 'VNPay API URL Production', FALSE, 'PRODUCTION'),
('VNP_PROD_005', 'return_url', 'https://yourdomain.com/payment/return', 'Return URL Production', FALSE, 'PRODUCTION'),
('VNP_PROD_006', 'notify_url', 'https://yourdomain.com/api/payments/vnpay/ipn', 'IPN URL Production', FALSE, 'PRODUCTION');