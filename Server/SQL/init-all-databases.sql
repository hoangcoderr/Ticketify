-- Script khởi tạo tất cả databases cho Ticketify
-- Script này sẽ được chạy tự động khi MySQL container khởi động lần đầu

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- Chạy các script SQL khác
-- MySQL sẽ tự động chạy tất cả .sql files trong /docker-entrypoint-initdb.d theo thứ tự alphabet

-- Note: Các file SQL riêng lẻ sẽ được chạy tự động bởi MySQL init process
-- File này chỉ để đảm bảo thứ tự và cấu hình chung

SET FOREIGN_KEY_CHECKS = 1;

