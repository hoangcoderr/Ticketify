-- =============================================
-- ADD ORDER_FAILED TO template_type ENUM
-- Thêm ORDER_FAILED vào enum template_type
-- =============================================

USE notification_service;

-- Thêm ORDER_FAILED vào enum template_type
ALTER TABLE `email_templates` 
MODIFY COLUMN `template_type` enum(
    'ORDER_CONFIRMATION',
    'ORDER_CANCELLED',
    'ORDER_FAILED',
    'PAYMENT_SUCCESS',
    'PAYMENT_FAILED',
    'EVENT_REMINDER',
    'WELCOME',
    'REFUND_SUCCESS',
    'REFUND_FAILED',
    'EVENT_CANCELLED',
    'EVENT_UPDATED',
    'PASSWORD_RESET',
    'EMAIL_VERIFICATION',
    'BOOKING_EXPIRED',
    'PROMOTIONAL',
    'NEWSLETTER'
) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL;

-- Kiểm tra kết quả
SHOW COLUMNS FROM email_templates LIKE 'template_type';
