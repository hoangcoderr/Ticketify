drop database if exists user_service;
     create database user_service;
use user_service;

CREATE TABLE users (
                       user_id VARCHAR(255) NOT NULL PRIMARY KEY, -- Khớp với GenerationType.UUID
                       full_name VARCHAR(255),
                       password VARCHAR(255) NOT NULL,
                       email VARCHAR(255) NOT NULL UNIQUE,
                       phone VARCHAR(255),
                       role ENUM('USER', 'ADMIN') NOT NULL,
                       created_at TIMESTAMP NOT NULL,
                       google_id VARCHAR(255) NULL,
                       profile_picture VARCHAR(500) NULL,
                       oauth_provider VARCHAR(50) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
