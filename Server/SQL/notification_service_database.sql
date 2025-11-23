/*
 Navicat Premium Dump SQL

 Source Server         : LocalDB
 Source Server Type    : MySQL
 Source Server Version : 100432 (10.4.32-MariaDB)
 Source Host           : localhost:3306
 Source Schema         : notification_service

 Target Server Type    : MySQL
 Target Server Version : 100432 (10.4.32-MariaDB)
 File Encoding         : 65001

 Date: 13/10/2025 22:14:13
*/
-- ---------------------------- xem lại db phần này
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
drop database if exists notification_service;
create database notification_service;
use notification_service;
-- ----------------------------
-- Table structure for email_analytics
-- ----------------------------
DROP TABLE IF EXISTS `email_analytics`;
CREATE TABLE `email_analytics`  (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `date` date NOT NULL,
  `template_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `emails_sent` int NULL DEFAULT 0,
  `emails_delivered` int NULL DEFAULT 0,
  `emails_failed` int NULL DEFAULT 0,
  `emails_bounced` int NULL DEFAULT 0,
  `emails_opened` int NULL DEFAULT 0,
  `emails_clicked` int NULL DEFAULT 0,
  `delivery_rate` decimal(5, 2) NULL DEFAULT 0.00 COMMENT 'Percentage',
  `open_rate` decimal(5, 2) NULL DEFAULT 0.00 COMMENT 'Percentage',
  `click_rate` decimal(5, 2) NULL DEFAULT 0.00 COMMENT 'Percentage',
  `bounce_rate` decimal(5, 2) NULL DEFAULT 0.00 COMMENT 'Percentage',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `unique_date_template`(`date` ASC, `template_type` ASC) USING BTREE,
  INDEX `idx_date`(`date` ASC) USING BTREE,
  INDEX `idx_template_type`(`template_type` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of email_analytics
-- ----------------------------

-- ----------------------------
-- Table structure for email_batch_jobs
-- ----------------------------
DROP TABLE IF EXISTS `email_batch_jobs`;
CREATE TABLE `email_batch_jobs`  (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `batch_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT 'EVENT_CANCELLED, PROMOTIONAL, etc.',
  `event_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT 'For event-related batch sends',
  `template_code` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `batch_data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
  `recipient_count` int NULL DEFAULT 0 COMMENT 'Total recipients',
  `scheduled_notifications` int NULL DEFAULT 0 COMMENT 'Successfully scheduled emails',
  `sent_notifications` int NULL DEFAULT 0 COMMENT 'Successfully sent emails',
  `failed_notifications` int NULL DEFAULT 0 COMMENT 'Failed emails',
  `status` enum('PENDING','PROCESSING','COMPLETED','FAILED') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT 'PENDING',
  `started_at` timestamp NULL DEFAULT NULL,
  `completed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_batch_type`(`batch_type` ASC) USING BTREE,
  INDEX `idx_event_id`(`event_id` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  INDEX `idx_created_at`(`created_at` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of email_batch_jobs
-- ----------------------------

-- ----------------------------
-- Table structure for email_delivery_logs
-- ----------------------------
DROP TABLE IF EXISTS `email_delivery_logs`;
CREATE TABLE `email_delivery_logs`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `notification_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `event_type` enum('SENT','DELIVERED','OPENED','CLICKED','BOUNCED','COMPLAINED') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `event_timestamp` timestamp NOT NULL DEFAULT current_timestamp(),
  `provider_event_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `provider_data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL COMMENT 'Raw data from email provider webhook',
  `user_agent` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL,
  `ip_address` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `clicked_url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_notification_id`(`notification_id` ASC) USING BTREE,
  INDEX `idx_event_type`(`event_type` ASC) USING BTREE,
  INDEX `idx_event_timestamp`(`event_timestamp` ASC) USING BTREE,
  CONSTRAINT `email_delivery_logs_ibfk_1` FOREIGN KEY (`notification_id`) REFERENCES `email_notifications` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of email_delivery_logs
-- ----------------------------

-- ----------------------------
-- Table structure for email_notifications
-- ----------------------------
DROP TABLE IF EXISTS `email_notifications`;
CREATE TABLE `email_notifications`  (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `template_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `template_code` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `recipient_email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `recipient_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `user_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT 'Reference to user_service.users',
  `order_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT 'Reference to order_service.orders',
  `event_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT 'Reference to event_service.events',
  `payment_id` varchar(255) CHARACTER SET utf8mb4 COLLATE ut    f8mb4_general_ci NULL DEFAULT NULL COMMENT 'Reference to payment_service.payments',
  `email_subject` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `email_html_body` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `email_text_body` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL,
  `template_variables` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
  `has_attachments` tinyint(1) NULL DEFAULT 0,
  `attachment_count` int NULL DEFAULT 0 COMMENT 'Number of attachments',
  `attachment_info` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
  `scheduled_at` timestamp NULL DEFAULT NULL COMMENT 'When email is scheduled to be sent',
  `reminder_type` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT 'Reminder type: 24H, 1H for EVENT_REMINDER',
  `batch_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT 'Reference to batch job if part of batch send',
  `status` enum('PENDING','SENT','DELIVERED','FAILED','BOUNCED') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT 'PENDING',
  `sent_at` timestamp NULL DEFAULT NULL,
  `delivered_at` timestamp NULL DEFAULT NULL,
  `failed_at` timestamp NULL DEFAULT NULL,
  `error_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `error_message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL,
  `retry_count` int NULL DEFAULT 0,
  `max_retry_attempts` int NULL DEFAULT 3,
  `next_retry_at` timestamp NULL DEFAULT NULL,
  `provider_message_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT 'SendGrid/AWS SES message ID',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `template_id`(`template_id` ASC) USING BTREE,
  INDEX `idx_recipient_email`(`recipient_email` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  INDEX `idx_template_code`(`template_code` ASC) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_order_id`(`order_id` ASC) USING BTREE,
  INDEX `idx_event_id`(`event_id` ASC) USING BTREE,
  INDEX `idx_payment_id`(`payment_id` ASC) USING BTREE,
  INDEX `idx_sent_at`(`sent_at` ASC) USING BTREE,
  INDEX `idx_next_retry_at`(`next_retry_at` ASC) USING BTREE,
  INDEX `idx_created_at`(`created_at` ASC) USING BTREE,
  INDEX `idx_batch_id`(`batch_id` ASC) USING BTREE,
  INDEX `idx_scheduled_at`(`scheduled_at` ASC) USING BTREE,
  CONSTRAINT `email_notifications_ibfk_1` FOREIGN KEY (`template_id`) REFERENCES `email_templates` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of email_notifications
-- ----------------------------

-- ----------------------------
-- Table structure for email_templates
-- ----------------------------
DROP TABLE IF EXISTS `email_templates`;
CREATE TABLE `email_templates`  (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `template_code` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT 'Unique code for referencing template',
  `template_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT 'Display name for template',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT 'Detailed description of template purpose',
  `template_type` enum('ORDER_CONFIRMATION','ORDER_CANCELLED','PAYMENT_SUCCESS','PAYMENT_FAILED','EVENT_REMINDER','WELCOME','REFUND_SUCCESS','REFUND_FAILED','EVENT_CANCELLED','EVENT_UPDATED','PASSWORD_RESET','EMAIL_VERIFICATION','BOOKING_EXPIRED','PROMOTIONAL','NEWSLETTER') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `category` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT 'Additional category: transactional, marketing, system',
  `tags` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
  `priority` enum('LOW','MEDIUM','HIGH','CRITICAL') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT 'MEDIUM',
  `language_code` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT 'vi' COMMENT 'vi, en, etc.',
  `subject_template` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT 'Subject with variables: {{customerName}}, {{eventTitle}}',
  `preheader_text` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT 'Preview text shown in inbox',
  `html_template` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT 'Full HTML email template with variables',
  `text_template` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT 'Plain text fallback version',
  `layout_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT 'standard' COMMENT 'standard, minimal, promotional, transactional',
  `css_styles` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT 'Custom CSS styles for template',
  `header_html` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT 'Reusable header component',
  `footer_html` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT 'Reusable footer component',
  `required_variables` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
  `optional_variables` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
  `variable_validation_rules` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
  `sample_data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
  `supports_attachments` tinyint(1) NULL DEFAULT 0,
  `attachment_types` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
  `max_attachment_size_mb` int NULL DEFAULT 10,
  `version` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT '1.0.0' COMMENT 'Semantic versioning',
  `is_active` tinyint(1) NULL DEFAULT 1,
  `is_default` tinyint(1) NULL DEFAULT 0 COMMENT 'Default template for this template_type',
  `is_archived` tinyint(1) NULL DEFAULT 0,
  `is_test_variant` tinyint(1) NULL DEFAULT 0,
  `parent_template_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT 'Reference to original template if this is a variant',
  `variant_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT 'Name of this variant: A, B, Control, etc.',
  `usage_count` int NULL DEFAULT 0 COMMENT 'Number of times template has been used',
  `last_used_at` timestamp NULL DEFAULT NULL,
  `avg_open_rate` decimal(5, 2) NULL DEFAULT 0.00 COMMENT 'Average open rate percentage',
  `avg_click_rate` decimal(5, 2) NULL DEFAULT 0.00 COMMENT 'Average click rate percentage',
  `created_by` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT 'User ID who created this template',
  `updated_by` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT 'User ID who last updated',
  `approved_by` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT 'User ID who approved this template',
  `approved_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `template_code`(`template_code` ASC) USING BTREE,
  INDEX `idx_template_code`(`template_code` ASC) USING BTREE,
  INDEX `idx_template_type`(`template_type` ASC) USING BTREE,
  INDEX `idx_category`(`category` ASC) USING BTREE,
  INDEX `idx_language`(`language_code` ASC) USING BTREE,
  INDEX `idx_active_default`(`is_active` ASC, `is_default` ASC) USING BTREE,
  INDEX `idx_priority`(`priority` ASC) USING BTREE,
  INDEX `idx_parent_variant`(`parent_template_id` ASC, `is_test_variant` ASC) USING BTREE,
  INDEX `idx_last_used`(`last_used_at` ASC) USING BTREE,
  CONSTRAINT `email_templates_ibfk_1` FOREIGN KEY (`parent_template_id`) REFERENCES `email_templates` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `chk_version_format` CHECK (`version` regexp '^[0-9]+\\.[0-9]+\\.[0-9]+$'),
  CONSTRAINT `chk_open_rate` CHECK (`avg_open_rate` >= 0 and `avg_open_rate` <= 100),
  CONSTRAINT `chk_click_rate` CHECK (`avg_click_rate` >= 0 and `avg_click_rate` <= 100)
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of email_templates
-- ----------------------------
INSERT INTO `email_templates` VALUES ('TEMPLATE_001', 'ORDER_CONFIRMATION', 'Xác nhận đặt vé', 'Email xác nhận khi khách hàng đặt vé thành công', 'ORDER_CONFIRMATION', 'transactional', NULL, 'HIGH', 'vi', 'Xác nhận đặt vé thành công - {{orderNumber}}', 'Cảm ơn bạn đã đặt vé cho {{eventTitle}}', '<!DOCTYPE html>\r\n<html lang=\"vi\">\r\n<head>\r\n    <meta charset=\"UTF-8\">\r\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\r\n</head>\r\n<body style=\"margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;\">\r\n    <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #f4f4f4; padding: 20px 0;\">\r\n        <tr>\r\n            <td align=\"center\">\r\n                <table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);\">\r\n                    <tr>\r\n                        <td style=\"background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;\">\r\n                            <h1 style=\"margin: 0; color: #ffffff; font-size: 28px;\">✅ Xác nhận đặt vé</h1>\r\n                        </td>\r\n                    </tr>\r\n                    <tr>\r\n                        <td style=\"padding: 40px 30px;\">\r\n                            <h2 style=\"margin: 0 0 15px 0; color: #333;\">Xin chào {{customerName}},</h2>\r\n                            <p style=\"margin: 0 0 20px 0; color: #666; font-size: 16px; line-height: 1.6;\">\r\n                                Cảm ơn bạn đã đặt vé! Đơn hàng của bạn đã được xác nhận thành công.\r\n                            </p>\r\n                            \r\n                            <!-- Event Info Box -->\r\n                            <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background: linear-gradient(135deg, #f8f9ff 0%, #fff5f7 100%); border-radius: 12px; padding: 25px; margin: 20px 0; border: 2px solid #667eea;\">\r\n                                <tr>\r\n                                    <td>\r\n                                        <h3 style=\"margin: 0 0 15px 0; color: #667eea; font-size: 20px;\">🎉 {{eventTitle}}</h3>\r\n                                        <table width=\"100%\" cellpadding=\"8\" cellspacing=\"0\">\r\n                                            <tr>\r\n                                                <td style=\"color: #666; font-size: 14px; padding: 5px 0;\"><strong>📋 Mã đơn hàng:</strong></td>\r\n                                                <td style=\"color: #333; font-size: 14px; text-align: right; padding: 5px 0;\">{{orderNumber}}</td>\r\n                                            </tr>\r\n                                            <tr>\r\n                                                <td style=\"color: #666; font-size: 14px; padding: 5px 0;\"><strong>📅 Ngày đặt:</strong></td>\r\n                                                <td style=\"color: #333; font-size: 14px; text-align: right; padding: 5px 0;\">{{orderDate}}</td>\r\n                                            </tr>\r\n                                            <tr>\r\n                                                <td style=\"color: #666; font-size: 14px; padding: 5px 0;\"><strong>🎫 Ngày sự kiện:</strong></td>\r\n                                                <td style=\"color: #333; font-size: 14px; text-align: right; padding: 5px 0;\">{{eventDate}}</td>\r\n                                            </tr>\r\n                                            <tr>\r\n                                                <td style=\"color: #666; font-size: 14px; padding: 5px 0;\"><strong>📍 Địa điểm:</strong></td>\r\n                                                <td style=\"color: #333; font-size: 14px; text-align: right; padding: 5px 0;\">{{venue}}</td>\r\n                                            </tr>\r\n                                            <tr style=\"border-top: 2px solid #667eea;\">\r\n                                                <td style=\"color: #667eea; font-size: 16px; font-weight: bold; padding-top: 15px;\">💰 Tổng tiền:</td>\r\n                                                <td style=\"color: #667eea; font-size: 18px; font-weight: bold; text-align: right; padding-top: 15px;\">{{totalAmount}} VND</td>\r\n                                            </tr>\r\n                                        </table>\r\n                                    </td>\r\n                                </tr>\r\n                            </table>\r\n                            \r\n                            <p style=\"margin: 25px 0; padding: 20px; background-color: #fff8e1; border-left: 4px solid #ffc107; border-radius: 4px; color: #856404; font-size: 14px;\">\r\n                                ⏳ <strong>Tiếp theo:</strong> Vé điện tử sẽ được gửi đến bạn ngay sau khi thanh toán thành công.\r\n                            </p>\r\n                        </td>\r\n                    </tr>\r\n                    <tr>\r\n                        <td style=\"background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #e0e0e0;\">\r\n                            <p style=\"margin: 0; color: #666; font-size: 14px;\">© 2025 Ticketify</p>\r\n                        </td>\r\n                    </tr>\r\n                </table>\r\n            </td>\r\n        </tr>\r\n    </table>\r\n</body>\r\n</html>', 'Xin chào {{customerName}}, Cảm ơn bạn đã đặt vé cho sự kiện {{eventTitle}}. Mã đơn hàng: {{orderNumber}}. Ngày đặt: {{orderDate}}. Tổng tiền: {{totalAmount}} VND.', 'transactional', NULL, NULL, NULL, '[\"customerName\", \"eventTitle\", \"orderNumber\", \"orderDate\", \"totalAmount\"]', '[\"eventDate\", \"venue\", \"eventDescription\"]', NULL, NULL, 0, NULL, 10, '1.0.0', 1, 1, 0, 0, NULL, NULL, 1, '2025-10-13 15:05:11', 0.00, 0.00, NULL, NULL, NULL, NULL, '2025-10-13 20:33:22', '2025-10-13 22:12:07');
INSERT INTO `email_templates` VALUES ('TEMPLATE_002', 'PAYMENT_SUCCESS', 'Vé điện tử của bạn', 'Email gửi vé điện tử sau khi thanh toán thành công', 'PAYMENT_SUCCESS', 'transactional', NULL, 'CRITICAL', 'vi', 'Vé điện tử - {{eventTitle}}', 'Vé của bạn đã sẵn sàng! Xem ngay QR code.', '<!DOCTYPE html>\r\n<html lang=\"vi\">\r\n<head>\r\n    <meta charset=\"UTF-8\">\r\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\r\n</head>\r\n<body style=\"margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;\">\r\n    <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #f4f4f4; padding: 20px 0;\">\r\n        <tr>\r\n            <td align=\"center\">\r\n                <table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);\">\r\n                    <tr>\r\n                        <td style=\"background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); padding: 30px; text-align: center;\">\r\n                            <h1 style=\"margin: 0; color: #ffffff; font-size: 28px;\">🎫 Vé điện tử của bạn</h1>\r\n                        </td>\r\n                    </tr>\r\n                    <tr>\r\n                        <td style=\"padding: 40px 30px;\">\r\n                            <h2 style=\"margin: 0 0 15px 0; color: #333;\">Xin chào {{customerName}},</h2>\r\n                            <p style=\"margin: 0 0 25px 0; color: #666; font-size: 16px; line-height: 1.6;\">\r\n                                🎉 <strong>Thanh toán thành công!</strong> Vé điện tử của bạn đã sẵn sàng.\r\n                            </p>\r\n                            \r\n                            <!-- Ticket Box -->\r\n                            <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"border: 3px solid #11998e; border-radius: 12px; overflow: hidden; margin: 20px 0;\">\r\n                                <tr>\r\n                                    <td style=\"background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); padding: 20px; text-align: center;\">\r\n                                        <h3 style=\"margin: 0; color: #ffffff; font-size: 22px;\">{{eventTitle}}</h3>\r\n                                    </td>\r\n                                </tr>\r\n                                <tr>\r\n                                    <td style=\"padding: 25px; background-color: #f8fff8;\">\r\n                                        <table width=\"100%\" cellpadding=\"8\" cellspacing=\"0\">\r\n                                            <tr>\r\n                                                <td style=\"color: #666; font-size: 14px;\"><strong>🕒 Thời gian:</strong></td>\r\n                                                <td style=\"color: #333; font-size: 14px; text-align: right;\">{{eventDateTime}}</td>\r\n                                            </tr>\r\n                                            <tr>\r\n                                                <td style=\"color: #666; font-size: 14px;\"><strong>📍 Địa điểm:</strong></td>\r\n                                                <td style=\"color: #333; font-size: 14px; text-align: right;\">{{venue}}</td>\r\n                                            </tr>\r\n                                            <tr>\r\n                                                <td style=\"color: #666; font-size: 14px;\"><strong>🎟️ Loại vé:</strong></td>\r\n                                                <td style=\"color: #333; font-size: 14px; text-align: right;\">{{ticketTypeName}}</td>\r\n                                            </tr>\r\n                                            <tr>\r\n                                                <td style=\"color: #666; font-size: 14px;\"><strong>🔢 Số lượng:</strong></td>\r\n                                                <td style=\"color: #333; font-size: 14px; text-align: right;\">{{ticketQuantity}} vé</td>\r\n                                            </tr>\r\n                                        </table>\r\n                                        \r\n                                        <!-- QR Code -->\r\n                                        <div style=\"text-align: center; margin: 30px 0; padding: 20px; background-color: #ffffff; border-radius: 8px; border: 2px dashed #11998e;\">\r\n                                            <p style=\"margin: 0 0 15px 0; color: #11998e; font-weight: bold; font-size: 16px;\">Mã QR của bạn</p>\r\n                                            <img src=\"{{qrCodeUrl}}\" alt=\"QR Code\" style=\"width: 200px; height: 200px; display: block; margin: 0 auto;\"/>\r\n                                            <p style=\"margin: 15px 0 0 0; color: #666; font-size: 13px;\">Vui lòng xuất trình mã này tại cửa vào</p>\r\n                                        </div>\r\n                                    </td>\r\n                                </tr>\r\n                            </table>\r\n                            \r\n                            <table width=\"100%\" cellpadding=\"15\" cellspacing=\"0\" style=\"background-color: #e8f5f1; border-radius: 8px; margin: 20px 0;\">\r\n                                <tr>\r\n                                    <td>\r\n                                        <p style=\"margin: 0; color: #11998e; font-size: 14px; line-height: 1.6;\">\r\n                                            <strong>💡 Lưu ý quan trọng:</strong><br>\r\n                                            • Vui lòng đến sớm 30 phút để check-in<br>\r\n                                            • Mang theo giấy tờ tùy thân để xác nhận<br>\r\n                                            • Lưu mã QR để truy cập nhanh chóng\r\n                                        </p>\r\n                                    </td>\r\n                                </tr>\r\n                            </table>\r\n                        </td>\r\n                    </tr>\r\n                    <tr>\r\n                        <td style=\"background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #e0e0e0;\">\r\n                            <p style=\"margin: 0; color: #666; font-size: 14px;\">© 2025 Ticketify - Chúc bạn có trải nghiệm tuyệt vời! 🎉</p>\r\n                        </td>\r\n                    </tr>\r\n                </table>\r\n            </td>\r\n        </tr>\r\n    </table>\r\n</body>\r\n</html>', 'Xin chào {{customerName}}, Thanh toán thành công! Vé điện tử: {{eventTitle}}. Thời gian: {{eventDateTime}}. Địa điểm: {{venue}}. Loại vé: {{ticketTypeName}}. Số lượng: {{ticketQuantity}} vé.', 'transactional', NULL, NULL, NULL, '[\"customerName\", \"eventTitle\", \"eventDateTime\", \"venue\", \"ticketTypeName\", \"ticketQuantity\", \"qrCodeUrl\"]', '[\"orderNumber\", \"totalAmount\", \"seatInfo\"]', NULL, NULL, 1, '[\"qr-code\", \"pdf-ticket\"]', 10, '1.0.0', 1, 1, 0, 0, NULL, NULL, 2, '2025-10-13 15:12:53', 0.00, 0.00, NULL, NULL, NULL, NULL, '2025-10-13 20:33:22', '2025-10-13 15:12:53');
INSERT INTO `email_templates` VALUES ('TEMPLATE_003', 'EVENT_REMINDER', 'Nhắc nhở sự kiện sắp diễn ra', 'Email nhắc nhở khách hàng về sự kiện sắp diễn ra', 'EVENT_REMINDER', 'transactional', NULL, 'MEDIUM', 'vi', 'Sự kiện {{eventTitle}} sắp diễn ra trong {{timeUntilEvent}}', 'Đừng quên! {{eventTitle}} sắp bắt đầu.', '<!DOCTYPE html>\r\n<html lang=\"vi\">\r\n<head>\r\n    <meta charset=\"UTF-8\">\r\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0;\">\r\n</head>\r\n<body style=\"margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;\">\r\n    <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #f4f4f4; padding: 20px 0;\">\r\n        <tr>\r\n            <td align=\"center\">\r\n                <table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);\">\r\n                    <tr>\r\n                        <td style=\"background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 30px; text-align: center;\">\r\n                            <h1 style=\"margin: 0; color: #ffffff; font-size: 28px;\">⏰ Nhắc nhở sự kiện</h1>\r\n                        </td>\r\n                    </tr>\r\n                    <tr>\r\n                        <td style=\"padding: 40px 30px;\">\r\n                            <h2 style=\"margin: 0 0 15px 0; color: #333;\">Xin chào {{customerName}},</h2>\r\n                            <p style=\"margin: 0 0 25px 0; color: #666; font-size: 16px; line-height: 1.6;\">\r\n                                Sự kiện mà bạn đã đăng ký sắp bắt đầu! Đừng quên chuẩn bị nhé! 🎉\r\n                            </p>\r\n                            \r\n                            <!-- Countdown Box -->\r\n                            <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background: linear-gradient(135deg, #fff5f7 0%, #ffeef0 100%); border: 3px solid #f5576c; border-radius: 12px; padding: 30px; margin: 20px 0; text-align: center;\">\r\n                                <tr>\r\n                                    <td>\r\n                                        <p style=\"margin: 0 0 10px 0; color: #f5576c; font-size: 18px; font-weight: bold;\">SỰ KIỆN SẮP DIỄN RA TRONG</p>\r\n                                        <p style=\"margin: 0; color: #f5576c; font-size: 36px; font-weight: bold;\">{{timeUntilEvent}}</p>\r\n                                    </td>\r\n                                </tr>\r\n                            </table>\r\n                            \r\n                            <!-- Event Details -->\r\n                            <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #f8f9ff; border-radius: 8px; padding: 25px; margin: 20px 0;\">\r\n                                <tr>\r\n                                    <td>\r\n                                        <h3 style=\"margin: 0 0 15px 0; color: #f5576c; font-size: 20px;\">{{eventTitle}}</h3>\r\n                                        <table width=\"100%\" cellpadding=\"8\" cellspacing=\"0\">\r\n                                            <tr>\r\n                                                <td style=\"color: #666; font-size: 14px;\"><strong>📅 Thời gian:</strong></td>\r\n                                                <td style=\"color: #333; font-size: 14px; text-align: right;\">{{eventDateTime}}</td>\r\n                                            </tr>\r\n                                            <tr>\r\n                                                <td style=\"color: #666; font-size: 14px;\"><strong>📍 Địa điểm:</strong></td>\r\n                                                <td style=\"color: #333; font-size: 14px; text-align: right;\">{{venue}}</td>\r\n                                            </tr>\r\n                                            <tr>\r\n                                                <td colspan=\"2\" style=\"color: #666; font-size: 14px; padding-top: 10px;\">\r\n                                                    <strong>🗺️ Địa chỉ:</strong><br>\r\n                                                    {{venueAddress}}\r\n                                                </td>\r\n                                            </tr>\r\n                                        </table>\r\n                                    </td>\r\n                                </tr>\r\n                            </table>\r\n                            \r\n                            <!-- Checklist -->\r\n                            <table width=\"100%\" cellpadding=\"15\" cellspacing=\"0\" style=\"background-color: #e8f5e9; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4caf50;\">\r\n                                <tr>\r\n                                    <td>\r\n                                        <p style=\"margin: 0 0 10px 0; color: #2e7d32; font-weight: bold; font-size: 16px;\">✅ Checklist trước khi đi:</p>\r\n                                        <p style=\"margin: 5px 0; color: #424242; font-size: 14px;\">• Kiểm tra vé điện tử hoặc QR code</p>\r\n                                        <p style=\"margin: 5px 0; color: #424242; font-size: 14px;\">• Mang theo giấy tờ tùy thân</p>\r\n                                        <p style=\"margin: 5px 0; color: #424242; font-size: 14px;\">• Đến sớm 30-45 phút</p>\r\n                                        <p style=\"margin: 5px 0; color: #424242; font-size: 14px;\">• Kiểm tra thông tin giao thông và bãi đậu xe</p>\r\n                                    </td>\r\n                                </tr>\r\n                            </table>\r\n                            \r\n                            <p style=\"margin: 20px 0 0 0; color: #666; font-size: 14px; text-align: center;\">\r\n                                Chúng tôi mong được gặp bạn tại sự kiện! 🎊\r\n                            </p>\r\n                        </td>\r\n                    </tr>\r\n                    <tr>\r\n                        <td style=\"background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #e0e0e0;\">\r\n                            <p style=\"margin: 0; color: #666; font-size: 14px;\">© 2025 Ticketify</p>\r\n                        </td>\r\n                    </tr>\r\n                </table>\r\n            </td>\r\n        </tr>\r\n    </table>\r\n</body>\r\n</html>', 'Xin chào {{customerName}}, Sự kiện {{eventTitle}} sẽ diễn ra trong {{timeUntilEvent}}! Thời gian: {{eventDateTime}}. Địa điểm: {{venue}}. Địa chỉ: {{venueAddress}}.', 'transactional', NULL, NULL, NULL, '[\"customerName\", \"eventTitle\", \"eventDateTime\", \"venue\", \"timeUntilEvent\"]', '[\"venueAddress\", \"parkingInfo\", \"weatherInfo\"]', NULL, NULL, 0, NULL, 10, '1.0.0', 1, 1, 0, 0, NULL, NULL, 1, '2025-10-13 15:06:18', 0.00, 0.00, NULL, NULL, NULL, NULL, '2025-10-13 20:33:22', '2025-10-13 22:12:07');
INSERT INTO `email_templates` VALUES ('TEMPLATE_004', 'WELCOME', 'Chào mừng đến với Ticketify', 'Email chào mừng người dùng mới đăng ký', 'WELCOME', 'system', NULL, 'LOW', 'vi', 'Chào mừng {{customerName}} đến với Ticketify!', 'Khám phá hàng ngàn sự kiện thú vị đang chờ bạn!', '<!DOCTYPE html>\r\n<html lang=\"vi\">\r\n<head>\r\n    <meta charset=\"UTF-8\">\r\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\r\n    <title>Chào mừng đến với Ticketify</title>\r\n</head>\r\n<body style=\"margin: 0; padding: 0; font-family: Arial, Helvetica, sans-serif; background-color: #f4f4f4;\">\r\n    <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #f4f4f4; padding: 20px 0;\">\r\n        <tr>\r\n            <td align=\"center\">\r\n                <table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);\">\r\n                    \r\n                    <!-- Header -->\r\n                    <tr>\r\n                        <td style=\"background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;\">\r\n                            <h1 style=\"margin: 0; color: #ffffff; font-size: 32px; font-weight: bold;\">🎟️ Ticketify</h1>\r\n                            <p style=\"margin: 10px 0 0 0; color: #f0f0f0; font-size: 16px;\">Nền tảng đặt vé sự kiện hàng đầu</p>\r\n                        </td>\r\n                    </tr>\r\n                    \r\n                    <!-- Body -->\r\n                    <tr>\r\n                        <td style=\"padding: 40px 30px;\">\r\n                            <h2 style=\"margin: 0 0 20px 0; color: #333333; font-size: 24px;\">Xin chào {{customerName}}! 👋</h2>\r\n                            <p style=\"margin: 0 0 15px 0; color: #666666; font-size: 16px; line-height: 1.6;\">\r\n                                Chào mừng bạn đến với <strong style=\"color: #667eea;\">Ticketify</strong> - nơi bạn có thể khám phá và đặt vé cho hàng ngàn sự kiện thú vị!\r\n                            </p>\r\n                            \r\n                            <!-- Features -->\r\n                            <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"margin: 30px 0;\">\r\n                                <tr>\r\n                                    <td style=\"padding: 20px; background-color: #f8f9ff; border-radius: 8px; margin-bottom: 15px;\">\r\n                                        <h3 style=\"margin: 0 0 10px 0; color: #667eea; font-size: 18px;\">🎭 Khám phá sự kiện</h3>\r\n                                        <p style=\"margin: 0; color: #666666; font-size: 14px; line-height: 1.5;\">\r\n                                            Tìm kiếm các buổi hòa nhạc, sự kiện thể thao, hội thảo và nhiều hơn nữa\r\n                                        </p>\r\n                                    </td>\r\n                                </tr>\r\n                                <tr>\r\n                                    <td style=\"padding: 20px; background-color: #f8f9ff; border-radius: 8px; margin-bottom: 15px;\">\r\n                                        <h3 style=\"margin: 0 0 10px 0; color: #667eea; font-size: 18px;\">⚡ Đặt vé nhanh chóng</h3>\r\n                                        <p style=\"margin: 0; color: #666666; font-size: 14px; line-height: 1.5;\">\r\n                                            Thanh toán an toàn và nhận vé điện tử ngay lập tức\r\n                                        </p>\r\n                                    </td>\r\n                                </tr>\r\n                                <tr>\r\n                                    <td style=\"padding: 20px; background-color: #f8f9ff; border-radius: 8px;\">\r\n                                        <h3 style=\"margin: 0 0 10px 0; color: #667eea; font-size: 18px;\">📱 Quản lý dễ dàng</h3>\r\n                                        <p style=\"margin: 0; color: #666666; font-size: 14px; line-height: 1.5;\">\r\n                                            Theo dõi đơn hàng và lịch sử mua vé của bạn mọi lúc mọi nơi\r\n                                        </p>\r\n                                    </td>\r\n                                </tr>\r\n                            </table>\r\n                            \r\n                            <!-- CTA Button -->\r\n                            <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"margin: 30px 0;\">\r\n                                <tr>\r\n                                    <td align=\"center\">\r\n                                        <a href=\"{{websiteUrl}}\" style=\"display: inline-block; padding: 16px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 50px; font-size: 16px; font-weight: bold; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);\">\r\n                                            🚀 Khám phá ngay\r\n                                        </a>\r\n                                    </td>\r\n                                </tr>\r\n                            </table>\r\n                            \r\n                            <p style=\"margin: 20px 0 0 0; color: #999999; font-size: 14px; line-height: 1.5;\">\r\n                                Nếu bạn có bất kỳ câu hỏi nào, đừng ngần ngại liên hệ với đội ngũ hỗ trợ của chúng tôi.\r\n                            </p>\r\n                        </td>\r\n                    </tr>\r\n                    \r\n                    <!-- Footer -->\r\n                    <tr>\r\n                        <td style=\"background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e0e0e0;\">\r\n                            <p style=\"margin: 0 0 10px 0; color: #666666; font-size: 14px;\">\r\n                                © 2025 Ticketify. All rights reserved.\r\n                            </p>\r\n                            <p style=\"margin: 0; color: #999999; font-size: 12px;\">\r\n                                Bạn nhận được email này vì đã đăng ký tài khoản Ticketify\r\n                            </p>\r\n                        </td>\r\n                    </tr>\r\n                    \r\n                </table>\r\n            </td>\r\n        </tr>\r\n    </table>\r\n</body>\r\n</html>', 'Xin chào {{customerName}}, Chào mừng bạn đến với Ticketify - Nền tảng đặt vé sự kiện hàng đầu! Khám phá sự kiện: Tìm kiếm các buổi hòa nhạc, sự kiện thể thao, hội thảo. Đặt vé nhanh chóng: Thanh toán an toàn và nhận vé điện tử ngay. Quản lý dễ dàng: Theo dõi đơn hàng mọi lúc. Truy cập: {{websiteUrl}}', 'promotional', NULL, NULL, NULL, '[\"customerName\", \"websiteUrl\"]', '[\"firstName\", \"lastName\", \"promoCode\"]', NULL, NULL, 0, NULL, 10, '1.0.0', 1, 1, 0, 0, NULL, NULL, 6, '2025-10-13 15:12:20', 0.00, 0.00, NULL, NULL, NULL, NULL, '2025-10-13 20:33:22', '2025-10-13 15:12:20');
INSERT INTO `email_templates` VALUES ('TEMPLATE_005', 'EVENT_CANCELLED', 'Thông báo hủy sự kiện', 'Email thông báo khi sự kiện bị hủy và hoàn tiền', 'EVENT_CANCELLED', 'transactional', NULL, 'CRITICAL', 'vi', 'Thông báo hủy sự kiện - {{eventTitle}}', 'Sự kiện đã bị hủy. Chúng tôi sẽ hoàn tiền cho bạn.', '<!DOCTYPE html>\r\n<html lang=\"vi\">\r\n<head>\r\n    <meta charset=\"UTF-8\">\r\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0;\">\r\n</head>\r\n<body style=\"margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;\">\r\n    <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #f4f4f4; padding: 20px 0;\">\r\n        <tr>\r\n            <td align=\"center\">\r\n                <table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);\">\r\n                    <tr>\r\n                        <td style=\"background: linear-gradient(135deg, #fc4a1a 0%, #f7b733 100%); padding: 30px; text-align: center;\">\r\n                            <h1 style=\"margin: 0; color: #ffffff; font-size: 28px;\">⚠️ Thông báo hủy sự kiện</h1>\r\n                        </td>\r\n                    </tr>\r\n                    <tr>\r\n                        <td style=\"padding: 40px 30px;\">\r\n                            <h2 style=\"margin: 0 0 15px 0; color: #333;\">Xin chào {{customerName}},</h2>\r\n                            <p style=\"margin: 0 0 25px 0; color: #666; font-size: 16px; line-height: 1.6;\">\r\n                                Chúng tôi rất tiếc phải thông báo rằng sự kiện <strong>{{eventTitle}}</strong> đã bị hủy.\r\n                            </p>\r\n                            \r\n                            <!-- Cancellation Reason -->\r\n                            <table width=\"100%\" cellpadding=\"20\" cellspacing=\"0\" style=\"background-color: #fff8e1; border-left: 4px solid #ffc107; border-radius: 8px; margin: 20px 0;\">\r\n                                <tr>\r\n                                    <td>\r\n                                        <p style=\"margin: 0 0 10px 0; color: #856404; font-weight: bold; font-size: 16px;\">📋 Lý do hủy:</p>\r\n                                        <p style=\"margin: 0; color: #666; font-size: 14px; line-height: 1.6;\">{{cancellationReason}}</p>\r\n                                    </td>\r\n                                </tr>\r\n                            </table>\r\n                            \r\n                            <!-- Refund Information -->\r\n                            <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%); border-radius: 12px; padding: 25px; margin: 20px 0; border: 2px solid #4caf50;\">\r\n                                <tr>\r\n                                    <td>\r\n                                        <h3 style=\"margin: 0 0 15px 0; color: #2e7d32; font-size: 20px;\">💰 Thông tin hoàn tiền</h3>\r\n                                        <table width=\"100%\" cellpadding=\"8\" cellspacing=\"0\">\r\n                                            <tr>\r\n                                                <td style=\"color: #666; font-size: 14px;\"><strong>Mã đơn hàng:</strong></td>\r\n                                                <td style=\"color: #333; font-size: 14px; text-align: right;\">{{orderNumber}}</td>\r\n                                            </tr>\r\n                                            <tr>\r\n                                                <td style=\"color: #666; font-size: 14px;\"><strong>Số tiền hoàn lại:</strong></td>\r\n                                                <td style=\"color: #2e7d32; font-size: 16px; font-weight: bold; text-align: right;\">{{refundAmount}} VND</td>\r\n                                            </tr>\r\n                                            <tr>\r\n                                                <td style=\"color: #666; font-size: 14px;\"><strong>Thời gian xử lý:</strong></td>\r\n                                                <td style=\"color: #333; font-size: 14px; text-align: right;\">{{refundProcessingDays}} ngày làm việc</td>\r\n                                            </tr>\r\n                                        </table>\r\n                                    </td>\r\n                                </tr>\r\n                            </table>\r\n                            \r\n                            <table width=\"100%\" cellpadding=\"15\" cellspacing=\"0\" style=\"background-color: #e3f2fd; border-radius: 8px; margin: 20px 0;\">\r\n                                <tr>\r\n                                    <td style=\"text-align: center;\">\r\n                                        <p style=\"margin: 0; color: #1565c0; font-size: 14px; line-height: 1.6;\">\r\n                                            💳 Số tiền sẽ được hoàn lại vào phương thức thanh toán ban đầu của bạn.<br>\r\n                                            Bạn sẽ nhận được thông báo khi giao dịch hoàn tiền hoàn tất.\r\n                                        </p>\r\n                                    </td>\r\n                                </tr>\r\n                            </table>\r\n                            \r\n                            <p style=\"margin: 25px 0 0 0; color: #666; font-size: 14px; line-height: 1.6; text-align: center;\">\r\n                                Chúng tôi xin lỗi vì sự bất tiện này và hy vọng được phục vụ bạn trong tương lai! 🙏\r\n                            </p>\r\n                        </td>\r\n                    </tr>\r\n                    <tr>\r\n                        <td style=\"background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #e0e0e0;\">\r\n                            <p style=\"margin: 0 0 10px 0; color: #666; font-size: 14px;\">© 2025 Ticketify</p>\r\n                            <p style=\"margin: 0; color: #999; font-size: 12px;\">Liên hệ hỗ trợ: support@ticketify.com</p>\r\n                        </td>\r\n                    </tr>\r\n                </table>\r\n            </td>\r\n        </tr>\r\n    </table>\r\n</body>\r\n</html>', 'Xin chào {{customerName}}, Sự kiện {{eventTitle}} đã bị hủy. Lý do: {{cancellationReason}}. Số tiền hoàn lại: {{refundAmount}} VND. Thời gian xử lý: {{refundProcessingDays}} ngày.', 'transactional', NULL, NULL, NULL, '[\"customerName\", \"eventTitle\", \"cancellationReason\", \"refundAmount\", \"orderNumber\"]', '[\"refundProcessingDays\", \"supportEmail\", \"supportPhone\"]', NULL, NULL, 0, NULL, 10, '1.0.0', 1, 1, 0, 0, NULL, NULL, 1, '2025-10-13 15:06:41', 0.00, 0.00, NULL, NULL, NULL, NULL, '2025-10-13 20:33:22', '2025-10-13 22:12:07');

-- ----------------------------
-- Table structure for user_email_preferences
-- ----------------------------
DROP TABLE IF EXISTS `user_email_preferences`;
CREATE TABLE `user_email_preferences`  (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `user_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `email_enabled` tinyint(1) NULL DEFAULT 1,
  `order_confirmation_enabled` tinyint(1) NULL DEFAULT 1,
  `payment_success_enabled` tinyint(1) NULL DEFAULT 1,
  `event_reminder_enabled` tinyint(1) NULL DEFAULT 1,
  `marketing_emails_enabled` tinyint(1) NULL DEFAULT 0,
  `refund_notifications_enabled` tinyint(1) NULL DEFAULT 1,
  `event_updates_enabled` tinyint(1) NULL DEFAULT 1,
  `reminder_24h_enabled` tinyint(1) NULL DEFAULT 1,
  `reminder_1h_enabled` tinyint(1) NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_email_preferences
-- ----------------------------

SET FOREIGN_KEY_CHECKS = 1;
