-- =============================================
-- FIX PAYMENT_METHOD ENUM IN ORDERS TABLE
-- Thêm SEPAY và QR_CODE vào enum payment_method
-- =============================================

USE order_service;

-- Kiểm tra enum hiện tại
SHOW COLUMNS FROM orders LIKE 'payment_method';

-- Cách 1: ALTER TABLE để thêm giá trị mới vào enum
-- Lưu ý: MySQL không hỗ trợ ALTER ENUM trực tiếp, cần MODIFY COLUMN
ALTER TABLE orders 
MODIFY COLUMN payment_method ENUM(
    'VNPAY',
    'MOMO', 
    'ZALOPAY',
    'BANK_TRANSFER',
    'SEPAY',
    'QR_CODE'
) DEFAULT NULL;

-- Kiểm tra lại
SHOW COLUMNS FROM orders LIKE 'payment_method';

-- Kiểm tra xem có orders nào đang dùng payment_method không hợp lệ không
SELECT 
    id, 
    order_number, 
    payment_method, 
    status 
FROM orders 
WHERE payment_method IS NOT NULL 
ORDER BY created_at DESC 
LIMIT 10;

