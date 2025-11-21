-- =============================================
-- PAYMENT SERVICE DATABASE SCHEMA (SePay Integration)
-- =============================================
-- Database for Payment Processing Microservice
-- Handles payment processing with SePay VA integration
DROP DATABASE IF EXISTS payment_service;
CREATE DATABASE IF NOT EXISTS payment_service;
USE payment_service;

-- =============================================
-- PAYMENTS TABLE
-- =============================================
CREATE TABLE payments (
                          id BIGINT AUTO_INCREMENT PRIMARY KEY,
                          payment_reference VARCHAR(64) NOT NULL UNIQUE,

    -- Order reference
                          order_id VARCHAR(64) NOT NULL, -- Reference to order_service.orders
                          order_number VARCHAR(64) ,

    -- Customer information
                          customer_id VARCHAR(64), -- Reference to user_service.users
                          customer_email VARCHAR(128) ,
                          customer_name VARCHAR(128) ,
                          customer_phone VARCHAR(32),

    -- Amount information
                          amount DECIMAL(19, 2) NOT NULL,
                          currency VARCHAR(8) NOT NULL DEFAULT 'VND',

    -- Payment method and status
                          payment_method ENUM('COD', 'BANK_TRANSFER', 'CARD', 'SEPAY_VA') DEFAULT 'SEPAY_VA',
                          status ENUM('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED', 'REFUNDED') DEFAULT 'PENDING',

    -- SePay VA fields
                          sepay_order_code VARCHAR(64) NULL COMMENT 'SePay order code',
                          sepay_va_account VARCHAR(64) NULL COMMENT 'SePay Virtual Account number',
                          sepay_bank_code VARCHAR(16) NULL COMMENT 'Bank code from SePay',
                          sepay_qr_content TEXT NULL COMMENT 'QR code content for VietQR',

    -- SePay transaction fields
                          sepay_transaction_id VARCHAR(64),
                          sepay_reference_code VARCHAR(64) NULL COMMENT 'SePay reference code',
                          sepay_code VARCHAR(64) NULL COMMENT 'SePay payment code',
                          sepay_gateway VARCHAR(64) NULL COMMENT 'Bank gateway name',
                          sepay_transfer_type VARCHAR(16) NULL COMMENT 'Transfer type (in/out)',
                          sepay_transfer_amount DECIMAL(19, 2) NULL COMMENT 'Actual transfer amount',
                          sepay_account_number VARCHAR(64) NULL COMMENT 'Bank account number',
                          sepay_sub_account VARCHAR(64) NULL COMMENT 'Sub account',
                          sepay_accumulated DECIMAL(19, 2) NULL COMMENT 'Account balance',
                          sepay_status VARCHAR(16) NULL COMMENT 'SePay status',
                          sepay_content TEXT NULL COMMENT 'Transaction content',
                          sepay_description TEXT NULL COMMENT 'Transaction description',
                          sepay_transaction_date TIMESTAMP NULL COMMENT 'Transaction date from bank',
                          sepay_raw_payload TEXT NULL COMMENT 'Raw webhook payload from SePay',

    -- URLs
                          return_url VARCHAR(512) NULL COMMENT 'URL sau khi thanh toán',
                          cancel_url VARCHAR(512) NULL COMMENT 'URL khi hủy thanh toán',
                          order_info TEXT NULL COMMENT 'Order information',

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
                          INDEX idx_customer_user_id (customer_id),
                          INDEX idx_status (status),
                          INDEX idx_payment_method (payment_method),
                          INDEX idx_sepay_order_code (sepay_order_code),
                          INDEX idx_sepay_va_account (sepay_va_account),
                          INDEX idx_sepay_transaction_id (sepay_transaction_id),
                          INDEX idx_sepay_reference_code (sepay_reference_code),
                          INDEX idx_expires_at (expires_at),
                          INDEX idx_created_at (created_at)
);

-- =============================================
-- SEPAY_WEBHOOK_LOGS TABLE
-- =============================================
CREATE TABLE sepay_webhook_logs (
                                    id BIGINT AUTO_INCREMENT PRIMARY KEY,

    -- Transaction reference
                                    sepay_order_code VARCHAR(64),
                                    payment_id BIGINT,

    -- Raw webhook data từ SePay
                                    raw_payload JSON NOT NULL COMMENT 'Tất cả data từ SePay webhook',

    -- Key webhook fields
                                    sepay_transaction_id BIGINT,
                                    sepay_status VARCHAR(16),
                                    sepay_amount DECIMAL(19, 2),
                                    sepay_bank_code VARCHAR(16),
                                    sepay_gateway VARCHAR(64),
                                    sepay_transfer_type VARCHAR(16),
                                    sepay_account_number VARCHAR(64),
                                    sepay_reference_code VARCHAR(64),
                                    sepay_content TEXT,

    -- Verification
                                    signature_verified BOOLEAN DEFAULT FALSE COMMENT 'Đã verify signature chưa',

    -- Processing status
                                    processing_status ENUM('RECEIVED', 'PROCESSING', 'PROCESSED', 'FAILED') DEFAULT 'RECEIVED',
                                    processing_result VARCHAR(10) COMMENT 'Response code gửi về SePay',
                                    processing_message TEXT,
                                    error_details TEXT,

    -- Request info
                                    client_ip VARCHAR(45),
                                    user_agent TEXT,

    -- Timing
                                    received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                                    processed_at TIMESTAMP NULL,

                                    INDEX idx_sepay_order_code (sepay_order_code),
                                    INDEX idx_payment_id (payment_id),
                                    INDEX idx_sepay_transaction_id (sepay_transaction_id),
                                    INDEX idx_processing_status (processing_status),
                                    INDEX idx_received_at (received_at),
                                    INDEX idx_signature_verified (signature_verified)
);

-- =============================================
-- REFUNDS TABLE
-- =============================================
CREATE TABLE refunds (
                         id BIGINT AUTO_INCREMENT PRIMARY KEY,
                         refund_reference VARCHAR(64) NOT NULL UNIQUE,

                         payment_id BIGINT NOT NULL,
                         order_id VARCHAR(64) NOT NULL, -- Reference to order_service.orders

                         refund_amount DECIMAL(19, 2) NOT NULL,
                         currency VARCHAR(8) NOT NULL DEFAULT 'VND',

                         refund_reason VARCHAR(255),
                         refund_type ENUM('FULL', 'PARTIAL') DEFAULT 'FULL',

                         status ENUM('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED') DEFAULT 'PENDING',

    -- SePay refund specific (nếu có hỗ trợ)
                         sepay_request_id VARCHAR(100) NULL COMMENT 'SePay refund request ID',
                         sepay_response_code VARCHAR(10) NULL COMMENT 'SePay refund response code',
                         sepay_response_message TEXT NULL COMMENT 'SePay refund response message',
                         sepay_trans_no VARCHAR(50) NULL COMMENT 'SePay refund transaction number',

    -- Requester info
                         requested_by VARCHAR(64) COMMENT 'User ID who requested refund',
                         approved_by VARCHAR(64) COMMENT 'Admin who approved refund',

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
                         INDEX idx_sepay_request_id (sepay_request_id),
                         INDEX idx_created_at (created_at)
);

-- =============================================
-- PAYOUT REQUESTS TABLE
-- =============================================
CREATE TABLE payout_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    payout_request_id VARCHAR(64) NOT NULL UNIQUE,
    event_id VARCHAR(64) NOT NULL,
    event_title VARCHAR(255),
    organizer_id VARCHAR(64) NOT NULL,
    organizer_email VARCHAR(128),
    organizer_name VARCHAR(128),
    total_revenue DECIMAL(19, 2) NOT NULL,
    platform_fee DECIMAL(19, 2) NOT NULL,
    platform_fee_rate DECIMAL(5, 4),
    net_payout_amount DECIMAL(19, 2) NOT NULL,
    currency VARCHAR(8) NOT NULL DEFAULT 'VND',
    bank_name VARCHAR(128),
    bank_account_number VARCHAR(64),
    bank_account_holder VARCHAR(128),
    bank_account_info TEXT,
    status ENUM('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED') DEFAULT 'PENDING',
    sepay_payout_transaction_id VARCHAR(128),
    sepay_status VARCHAR(32),
    sepay_raw_payload TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    failed_at TIMESTAMP NULL,
    failure_reason TEXT,
    admin_note TEXT,
    INDEX idx_payout_event_id (event_id),
    INDEX idx_payout_organizer_id (organizer_id),
    INDEX idx_payout_status (status),
    INDEX idx_payout_created_at (created_at),
    INDEX idx_payout_sepay_txn_id (sepay_payout_transaction_id)
);

-- =============================================
-- SEPAY_CONFIG TABLE (Optional - có thể xóa nếu không dùng)
-- =============================================
-- Bảng này có thể được xóa nếu chỉ dùng application.properties
-- Giữ lại để có thể migrate sang DB config sau này nếu cần
CREATE TABLE sepay_config (
                              id BIGINT AUTO_INCREMENT PRIMARY KEY,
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
                                   id BIGINT AUTO_INCREMENT PRIMARY KEY,
                                   date DATE NOT NULL,

    -- Transaction counts
                                   total_payments INT DEFAULT 0,
                                   successful_payments INT DEFAULT 0,
                                   failed_payments INT DEFAULT 0,
                                   cancelled_payments INT DEFAULT 0,

    -- Amount analytics
                                   total_amount DECIMAL(19, 2) DEFAULT 0,
                                   successful_amount DECIMAL(19, 2) DEFAULT 0,

    -- Refund analytics
                                   total_refunds INT DEFAULT 0,
                                   refund_amount DECIMAL(19, 2) DEFAULT 0,

    -- Performance metrics
                                   average_processing_time INT DEFAULT 0 COMMENT 'Average time in seconds',
                                   success_rate DECIMAL(5, 2) DEFAULT 0 COMMENT 'Success rate percentage',

    -- SePay specific metrics
                                   sepay_va_created INT DEFAULT 0 COMMENT 'Number of VA accounts created',
                                   sepay_webhooks_received INT DEFAULT 0 COMMENT 'Number of webhooks received',
                                   sepay_webhooks_processed INT DEFAULT 0 COMMENT 'Number of webhooks processed successfully',

                                   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                                   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

                                   UNIQUE KEY unique_date (date),
                                   INDEX idx_date (date)
);

