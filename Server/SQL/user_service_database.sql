drop database if exists user_service;
     create database user_service;
use user_service;
-- 1. Xóa các bảng cũ của user_service (CẢNH BÁO: Mất dữ liệu)
DROP TABLE IF EXISTS email_verification_tokens, password_reset_tokens, user_sessions, users;

-- 2. Tạo bảng USERS mới khớp với UserEntity (com.ticketify.main.entity)
CREATE TABLE users (
                       user_id VARCHAR(255) NOT NULL PRIMARY KEY, -- Khớp với GenerationType.UUID
                       full_name VARCHAR(255),
                       password VARCHAR(255) NOT NULL,
                       email VARCHAR(255) NOT NULL UNIQUE,
                       phone VARCHAR(255),
                       role ENUM('USER', 'ADMIN') NOT NULL, -- Giả định Role Enum có 2 giá trị này
                       created_at TIMESTAMP NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 3. Tạo bảng PASSWORDS mới khớp với PasswordEntity
CREATE TABLE passwords (
                           id VARCHAR(255) NOT NULL PRIMARY KEY,
                           pass VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;