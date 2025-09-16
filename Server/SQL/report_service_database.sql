-- =============================================
-- REPORT SERVICE DATABASE SCHEMA (Simplified)
-- =============================================
-- Database for Basic Reporting and Analytics
-- Provides simple reports for business metrics

CREATE DATABASE IF NOT EXISTS report_service;
USE report_service;

-- =============================================
-- REPORTS TABLE (Simplified)
-- =============================================
CREATE TABLE reports (
    id VARCHAR(255) NOT NULL PRIMARY KEY,
    report_name VARCHAR(255) NOT NULL,
    report_type ENUM('SALES', 'EVENTS', 'USERS', 'FINANCIAL') NOT NULL,
    
    -- Date range
    date_from DATE NOT NULL,
    date_to DATE NOT NULL,

    -- Status
    status ENUM('GENERATING', 'COMPLETED', 'FAILED') DEFAULT 'GENERATING',
    
    -- User who generated the report
    generated_by VARCHAR(255), -- Reference to user_service.users
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_report_type (report_type),
    INDEX idx_status (status),
    INDEX idx_generated_by (generated_by),
    INDEX idx_date_range (date_from, date_to)
);

-- =============================================
-- DAILY_STATS TABLE 
-- =============================================
CREATE TABLE daily_stats (
    id VARCHAR(255) NOT NULL PRIMARY KEY,
    stats_date DATE NOT NULL UNIQUE,
    
    -- Order statistics
    total_orders INT DEFAULT 0,
    completed_orders INT DEFAULT 0,
    cancelled_orders INT DEFAULT 0,
    
    -- Revenue statistics
    total_revenue DECIMAL(15, 2) DEFAULT 0,
    total_refunds DECIMAL(15, 2) DEFAULT 0,
    net_revenue DECIMAL(15, 2) DEFAULT 0,
    
    -- Event statistics
    active_events INT DEFAULT 0,
    tickets_sold INT DEFAULT 0,
    
    -- User statistics
    new_users INT DEFAULT 0,
    active_users INT DEFAULT 0,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_stats_date (stats_date)
);
