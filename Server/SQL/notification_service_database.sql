-- =============================================
-- NOTIFICATION SERVICE DATABASE SCHEMA (Email Only)
-- =============================================
-- Database for Email Notification Management
-- Optimized for email-only notifications with template system

CREATE DATABASE IF NOT EXISTS notification_service;
USE notification_service;

-- =============================================
-- EMAIL_TEMPLATES TABLE (Redesigned)
-- =============================================
CREATE TABLE email_templates (
    -- Primary identification
    id VARCHAR(255) PRIMARY KEY,
    template_code VARCHAR(100) NOT NULL UNIQUE COMMENT 'Unique code for referencing template',
    template_name VARCHAR(255) NOT NULL COMMENT 'Display name for template',
    description TEXT COMMENT 'Detailed description of template purpose',
    
    -- Template categorization
    template_type ENUM(
        'ORDER_CONFIRMATION',      -- Xác nhận đặt vé
        'PAYMENT_SUCCESS',         -- Thanh toán thành công + QR code
        'PAYMENT_FAILED',          -- Thanh toán thất bại
        'EVENT_REMINDER',          -- Nhắc nhở sự kiện
        'WELCOME',                 -- Chào mừng user mới
        'REFUND_SUCCESS',          -- Hoàn tiền thành công
        'REFUND_FAILED',           -- Hoàn tiền thất bại
        'EVENT_CANCELLED',         -- Sự kiện bị hủy
        'EVENT_UPDATED',           -- Thay đổi thông tin sự kiện
        'PASSWORD_RESET',          -- Đặt lại mật khẩu
        'EMAIL_VERIFICATION',      -- Xác thực email
        'BOOKING_EXPIRED',         -- Đơn hàng hết hạn
        'PROMOTIONAL',             -- Email khuyến mãi
        'NEWSLETTER'               -- Bản tin
    ) NOT NULL,
    
    category VARCHAR(50) COMMENT 'Additional category: transactional, marketing, system',
    tags JSON COMMENT 'Tags for easier filtering: ["urgent", "qr-code", "payment"]',
    priority ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') DEFAULT 'MEDIUM',
    
    -- Email content (Multi-language support)
    language_code VARCHAR(10) DEFAULT 'vi' COMMENT 'vi, en, etc.',
    subject_template VARCHAR(500) NOT NULL COMMENT 'Subject with variables: {{customerName}}, {{eventTitle}}',
    preheader_text VARCHAR(255) COMMENT 'Preview text shown in inbox',
    
    html_template TEXT NOT NULL COMMENT 'Full HTML email template with variables',
    text_template TEXT COMMENT 'Plain text fallback version',
    
    -- Template design
    layout_type VARCHAR(50) DEFAULT 'standard' COMMENT 'standard, minimal, promotional, transactional',
    css_styles TEXT COMMENT 'Custom CSS styles for template',
    header_html TEXT COMMENT 'Reusable header component',
    footer_html TEXT COMMENT 'Reusable footer component',
    
    -- Variables and validation
    required_variables JSON COMMENT 'Variables that must be provided: ["customerName", "orderNumber"]',
    optional_variables JSON COMMENT 'Optional variables with defaults',
    variable_validation_rules JSON COMMENT 'Validation rules for variables: {"email": "regex", "amount": "numeric"}',
    sample_data JSON COMMENT 'Sample data for preview/testing',
    
    -- Attachments configuration
    supports_attachments BOOLEAN DEFAULT FALSE,
    attachment_types JSON COMMENT 'Types of attachments: ["qr-code", "pdf-ticket", "invoice"]',
    max_attachment_size_mb INT DEFAULT 10,
    
    -- Status and versioning
    version VARCHAR(20) DEFAULT '1.0.0' COMMENT 'Semantic versioning',
    is_active BOOLEAN DEFAULT TRUE,
    is_default BOOLEAN DEFAULT FALSE COMMENT 'Default template for this template_type',
    is_archived BOOLEAN DEFAULT FALSE,
    
    -- A/B Testing support
    is_test_variant BOOLEAN DEFAULT FALSE,
    parent_template_id VARCHAR(255) COMMENT 'Reference to original template if this is a variant',
    variant_name VARCHAR(100) COMMENT 'Name of this variant: A, B, Control, etc.',
    
    -- Usage and performance tracking
    usage_count INT DEFAULT 0 COMMENT 'Number of times template has been used',
    last_used_at TIMESTAMP NULL,
    avg_open_rate DECIMAL(5, 2) DEFAULT 0 COMMENT 'Average open rate percentage',
    avg_click_rate DECIMAL(5, 2) DEFAULT 0 COMMENT 'Average click rate percentage',
    
    -- Metadata
    created_by VARCHAR(255) COMMENT 'User ID who created this template',
    updated_by VARCHAR(255) COMMENT 'User ID who last updated',
    approved_by VARCHAR(255) COMMENT 'User ID who approved this template',
    approved_at TIMESTAMP NULL,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Indexes for performance
    INDEX idx_template_code (template_code),
    INDEX idx_template_type (template_type),
    INDEX idx_category (category),
    INDEX idx_language (language_code),
    INDEX idx_active_default (is_active, is_default),
    INDEX idx_priority (priority),
    INDEX idx_parent_variant (parent_template_id, is_test_variant),
    INDEX idx_last_used (last_used_at),
    
    -- Foreign key for variants
    FOREIGN KEY (parent_template_id) REFERENCES email_templates(id) ON DELETE SET NULL,
    
    -- Constraints
    CONSTRAINT chk_version_format CHECK (version REGEXP '^[0-9]+\\.[0-9]+\\.[0-9]+$'),
    CONSTRAINT chk_open_rate CHECK (avg_open_rate >= 0 AND avg_open_rate <= 100),
    CONSTRAINT chk_click_rate CHECK (avg_click_rate >= 0 AND avg_click_rate <= 100)
);

-- =============================================
-- EMAIL_NOTIFICATIONS TABLE
-- =============================================
CREATE TABLE email_notifications (
    id VARCHAR(255) PRIMARY KEY,
    
    -- Template reference
    template_id VARCHAR(255) NOT NULL,
    template_code VARCHAR(100) NOT NULL,
    
    -- Recipient information
    recipient_email VARCHAR(255) NOT NULL,
    recipient_name VARCHAR(255),
    
    -- Related entities (for tracking)
    user_id VARCHAR(255) COMMENT 'Reference to user_service.users',
    order_id VARCHAR(255) COMMENT 'Reference to order_service.orders',
    event_id VARCHAR(255) COMMENT 'Reference to event_service.events',
    payment_id VARCHAR(255) COMMENT 'Reference to payment_service.payments',
    
    -- Email content (rendered)
    email_subject VARCHAR(500) NOT NULL,
    email_html_body TEXT NOT NULL,
    email_text_body TEXT,
    
    -- Template variables used (for debugging)
    template_variables JSON COMMENT 'Variables used to render template',
    
    -- Attachments
    has_attachments BOOLEAN DEFAULT FALSE,
    attachment_info JSON COMMENT 'Attachment details (QR codes, PDFs)',
    
    -- Status tracking
    status ENUM('PENDING', 'SENT', 'DELIVERED', 'FAILED', 'BOUNCED') DEFAULT 'PENDING',
    
    -- Delivery tracking
    sent_at TIMESTAMP NULL,
    delivered_at TIMESTAMP NULL,
    failed_at TIMESTAMP NULL,
    
    -- Error information
    error_code VARCHAR(50),
    error_message TEXT,
    retry_count INT DEFAULT 0,
    max_retry_attempts INT DEFAULT 3,
    next_retry_at TIMESTAMP NULL,
    
    -- Email provider info (if using external service)
    provider_message_id VARCHAR(255) COMMENT 'SendGrid/AWS SES message ID',
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (template_id) REFERENCES email_templates(id),
    
    INDEX idx_recipient_email (recipient_email),
    INDEX idx_status (status),
    INDEX idx_template_code (template_code),
    INDEX idx_user_id (user_id),
    INDEX idx_order_id (order_id),
    INDEX idx_event_id (event_id),
    INDEX idx_payment_id (payment_id),
    INDEX idx_sent_at (sent_at),
    INDEX idx_next_retry_at (next_retry_at),
    INDEX idx_created_at (created_at)
);

-- =============================================
-- USER_EMAIL_PREFERENCES TABLE
-- =============================================
CREATE TABLE user_email_preferences (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL UNIQUE, -- Reference to user_service.users
    
    -- Global email settings
    email_enabled BOOLEAN DEFAULT TRUE,
    
    -- Specific notification types
    order_confirmation_enabled BOOLEAN DEFAULT TRUE,
    payment_success_enabled BOOLEAN DEFAULT TRUE,
    event_reminder_enabled BOOLEAN DEFAULT TRUE,
    marketing_emails_enabled BOOLEAN DEFAULT FALSE,
    refund_notifications_enabled BOOLEAN DEFAULT TRUE,
    event_updates_enabled BOOLEAN DEFAULT TRUE,
    
    -- Email frequency for reminders
    reminder_24h_enabled BOOLEAN DEFAULT TRUE,
    reminder_1h_enabled BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_user_id (user_id)
);

-- =============================================
-- EMAIL_DELIVERY_LOGS TABLE (for detailed tracking)
-- =============================================
CREATE TABLE email_delivery_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    notification_id VARCHAR(255) NOT NULL,
    
    -- Event tracking
    event_type ENUM('SENT', 'DELIVERED', 'OPENED', 'CLICKED', 'BOUNCED', 'COMPLAINED') NOT NULL,
    event_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Provider specific data
    provider_event_id VARCHAR(255),
    provider_data JSON COMMENT 'Raw data from email provider webhook',
    
    -- User agent info (for opens/clicks)
    user_agent TEXT,
    ip_address VARCHAR(45),
    
    -- URLs clicked (for click tracking)
    clicked_url VARCHAR(500),
    
    FOREIGN KEY (notification_id) REFERENCES email_notifications(id) ON DELETE CASCADE,
    
    INDEX idx_notification_id (notification_id),
    INDEX idx_event_type (event_type),
    INDEX idx_event_timestamp (event_timestamp)
);

-- =============================================
-- EMAIL_ANALYTICS TABLE (daily aggregation)
-- =============================================
CREATE TABLE email_analytics (
    id VARCHAR(255) PRIMARY KEY,
    date DATE NOT NULL,
    template_type VARCHAR(50) NOT NULL,
    
    -- Send statistics
    emails_sent INT DEFAULT 0,
    emails_delivered INT DEFAULT 0,
    emails_failed INT DEFAULT 0,
    emails_bounced INT DEFAULT 0,
    
    -- Engagement statistics
    emails_opened INT DEFAULT 0,
    emails_clicked INT DEFAULT 0,
    
    -- Calculated rates
    delivery_rate DECIMAL(5, 2) DEFAULT 0 COMMENT 'Percentage',
    open_rate DECIMAL(5, 2) DEFAULT 0 COMMENT 'Percentage',
    click_rate DECIMAL(5, 2) DEFAULT 0 COMMENT 'Percentage',
    bounce_rate DECIMAL(5, 2) DEFAULT 0 COMMENT 'Percentage',
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_date_template (date, template_type),
    INDEX idx_date (date),
    INDEX idx_template_type (template_type)
);

-- =============================================
-- INSERT INITIAL TEMPLATES
-- =============================================

-- Order Confirmation Template
INSERT INTO email_templates (
    id, template_code, template_name, description, template_type, 
    category, priority, language_code, subject_template, 
    preheader_text, html_template, text_template, layout_type,
    required_variables, optional_variables, 
    supports_attachments, is_default
) VALUES (
    'TEMPLATE_001', 
    'ORDER_CONFIRMATION', 
    'Xác nhận đặt vé', 
    'Email xác nhận khi khách hàng đặt vé thành công',
    'ORDER_CONFIRMATION',
    'transactional',
    'HIGH',
    'vi',
    'Xác nhận đặt vé thành công - {{orderNumber}}',
    'Cảm ơn bạn đã đặt vé cho {{eventTitle}}',
    '<!DOCTYPE html>
<html>
<head><title>Xác nhận đặt vé</title></head>
<body>
    <h2>Xin chào {{customerName}},</h2>
    <p>Cảm ơn bạn đã đặt vé cho sự kiện <strong>{{eventTitle}}</strong></p>
    <div>
        <h3>Thông tin đơn hàng:</h3>
        <p>Mã đơn hàng: {{orderNumber}}</p>
        <p>Ngày đặt: {{orderDate}}</p>
        <p>Tổng tiền: {{totalAmount}} VND</p>
    </div>
    <p>Vé sẽ được gửi sau khi thanh toán thành công.</p>
</body>
</html>',
    'Xin chào {{customerName}}, Cảm ơn bạn đã đặt vé cho sự kiện {{eventTitle}}. Mã đơn hàng: {{orderNumber}}. Ngày đặt: {{orderDate}}. Tổng tiền: {{totalAmount}} VND.',
    'transactional',
    '["customerName", "eventTitle", "orderNumber", "orderDate", "totalAmount"]',
    '["eventDate", "venue", "eventDescription"]',
    FALSE,
    TRUE
);

-- Payment Success Template
INSERT INTO email_templates (
    id, template_code, template_name, description, template_type, 
    category, priority, language_code, subject_template, 
    preheader_text, html_template, text_template, layout_type,
    required_variables, optional_variables, 
    supports_attachments, attachment_types, is_default
) VALUES (
    'TEMPLATE_002', 
    'PAYMENT_SUCCESS', 
    'Vé điện tử của bạn', 
    'Email gửi vé điện tử sau khi thanh toán thành công',
    'PAYMENT_SUCCESS',
    'transactional',
    'CRITICAL',
    'vi',
    'Vé điện tử - {{eventTitle}}',
    'Vé của bạn đã sẵn sàng! Xem ngay QR code.',
    '<!DOCTYPE html>
<html>
<head><title>Vé điện tử</title></head>
<body>
    <h2>Xin chào {{customerName}},</h2>
    <p>Thanh toán thành công! Đây là vé điện tử của bạn:</p>
    <div style="border: 2px solid #007bff; padding: 20px; margin: 20px 0;">
        <h3>{{eventTitle}}</h3>
        <p>Thời gian: {{eventDateTime}}</p>
        <p>Địa điểm: {{venue}}</p>
        <p>Loại vé: {{ticketTypeName}}</p>
        <p>Số lượng: {{ticketQuantity}} vé</p>
        <div style="text-align: center; margin: 20px 0;">
            <img src="{{qrCodeUrl}}" alt="QR Code" style="width: 200px; height: 200px;"/>
            <p>Vui lòng mang QR code này đến sự kiện</p>
        </div>
    </div>
    <p><strong>Lưu ý:</strong> Vui lòng đến sớm 30 phút để check-in.</p>
</body>
</html>',
    'Xin chào {{customerName}}, Thanh toán thành công! Vé điện tử: {{eventTitle}}. Thời gian: {{eventDateTime}}. Địa điểm: {{venue}}. Loại vé: {{ticketTypeName}}. Số lượng: {{ticketQuantity}} vé.',
    'transactional',
    '["customerName", "eventTitle", "eventDateTime", "venue", "ticketTypeName", "ticketQuantity", "qrCodeUrl"]',
    '["orderNumber", "totalAmount", "seatInfo"]',
    TRUE,
    '["qr-code", "pdf-ticket"]',
    TRUE
);

-- Event Reminder Template
INSERT INTO email_templates (
    id, template_code, template_name, description, template_type, 
    category, priority, language_code, subject_template, 
    preheader_text, html_template, text_template, layout_type,
    required_variables, optional_variables, 
    supports_attachments, is_default
) VALUES (
    'TEMPLATE_003', 
    'EVENT_REMINDER', 
    'Nhắc nhở sự kiện sắp diễn ra', 
    'Email nhắc nhở khách hàng về sự kiện sắp diễn ra',
    'EVENT_REMINDER',
    'transactional',
    'MEDIUM',
    'vi',
    'Sự kiện {{eventTitle}} sắp diễn ra trong {{timeUntilEvent}}',
    'Đừng quên! {{eventTitle}} sắp bắt đầu.',
    '<!DOCTYPE html>
<html>
<head><title>Nhắc nhở sự kiện</title></head>
<body>
    <h2>Xin chào {{customerName}},</h2>
    <p>Sự kiện <strong>{{eventTitle}}</strong> sẽ diễn ra trong {{timeUntilEvent}}!</p>
    <div>
        <h3>Thông tin sự kiện:</h3>
        <p>Thời gian: {{eventDateTime}}</p>
        <p>Địa điểm: {{venue}}</p>
        <p>Địa chỉ: {{venueAddress}}</p>
    </div>
    <p>Đừng quên mang theo vé điện tử hoặc QR code của bạn!</p>
    <p>Chúng tôi mong được gặp bạn tại sự kiện.</p>
</body>
</html>',
    'Xin chào {{customerName}}, Sự kiện {{eventTitle}} sẽ diễn ra trong {{timeUntilEvent}}! Thời gian: {{eventDateTime}}. Địa điểm: {{venue}}. Địa chỉ: {{venueAddress}}.',
    'transactional',
    '["customerName", "eventTitle", "eventDateTime", "venue", "timeUntilEvent"]',
    '["venueAddress", "parkingInfo", "weatherInfo"]',
    FALSE,
    TRUE
);

-- Welcome Template
INSERT INTO email_templates (
    id, template_code, template_name, description, template_type, 
    category, priority, language_code, subject_template, 
    preheader_text, html_template, text_template, layout_type,
    required_variables, optional_variables, 
    supports_attachments, is_default
) VALUES (
    'TEMPLATE_004', 
    'WELCOME', 
    'Chào mừng đến với Ticketify', 
    'Email chào mừng người dùng mới đăng ký',
    'WELCOME',
    'system',
    'LOW',
    'vi',
    'Chào mừng {{customerName}} đến với Ticketify!',
    'Khám phá hàng ngàn sự kiện thú vị đang chờ bạn!',
    '<!DOCTYPE html>
<html>
<head><title>Chào mừng</title></head>
<body>
    <h2>Xin chào {{customerName}},</h2>
    <p>Chào mừng bạn đến với <strong>Ticketify</strong> - Nền tảng đặt vé sự kiện hàng đầu!</p>
    <p>Với Ticketify, bạn có thể:</p>
    <ul>
        <li>Dễ dàng tìm kiếm và đặt vé các sự kiện yêu thích</li>
        <li>Nhận vé điện tử ngay lập tức</li>
        <li>Theo dõi đơn hàng và lịch sử mua vé</li>
    </ul>
    <p>Hãy khám phá những sự kiện thú vị đang chờ bạn!</p>
    <a href="{{websiteUrl}}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none;">Khám phá ngay</a>
</body>
</html>',
    'Xin chào {{customerName}}, Chào mừng bạn đến với Ticketify - Nền tảng đặt vé sự kiện hàng đầu!',
    'promotional',
    '["customerName", "websiteUrl"]',
    '["firstName", "lastName", "promoCode"]',
    FALSE,
    TRUE
);
