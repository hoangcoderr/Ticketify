/*
 Navicat Premium Dump SQL

 Source Server         : DockerDB
 Source Server Type    : MySQL
 Source Server Version : 80044 (8.0.44)
 Source Host           : localhost:3307
 Source Schema         : payment_service

 Target Server Type    : MySQL
 Target Server Version : 80044 (8.0.44)
 File Encoding         : 65001

 Date: 23/11/2025 17:55:36
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for event_revenues
-- ----------------------------
DROP TABLE IF EXISTS `event_revenues`;
CREATE TABLE `event_revenues`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `available_for_payout` decimal(19, 2) NULL DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `currency` varchar(8) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `event_id` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `last_updated_at` datetime(6) NULL DEFAULT NULL,
  `total_orders` int NOT NULL,
  `total_payout` decimal(19, 2) NULL DEFAULT NULL,
  `total_revenue` decimal(19, 2) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `idx_revenue_event_id`(`event_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of event_revenues
-- ----------------------------
INSERT INTO `event_revenues` VALUES (1, 140000.00, '2025-11-23 16:52:17.478742', 'VND', 'EVEN004', '2025-11-23 10:22:11.255852', 5, 0.00, 140000.00);
INSERT INTO `event_revenues` VALUES (2, 170000.00, '2025-11-23 17:25:40.401915', 'VND', 'EVEN003', '2025-11-23 10:43:43.567354', 4, 0.00, 170000.00);

-- ----------------------------
-- Table structure for payments
-- ----------------------------
DROP TABLE IF EXISTS `payments`;
CREATE TABLE `payments`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `payment_reference` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `order_id` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `order_number` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `customer_id` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `customer_email` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `customer_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `customer_phone` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `amount` decimal(19, 2) NOT NULL,
  `currency` varchar(8) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'VND',
  `payment_method` enum('COD','BANK_TRANSFER','CARD','SEPAY_VA') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT 'SEPAY_VA',
  `status` enum('PENDING','PROCESSING','COMPLETED','FAILED','CANCELLED','REFUNDED') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT 'PENDING',
  `sepay_order_code` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'SePay order code',
  `sepay_va_account` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'SePay Virtual Account number',
  `sepay_bank_code` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Bank code from SePay',
  `sepay_qr_content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'QR code content for VietQR',
  `sepay_transaction_id` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `sepay_reference_code` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'SePay reference code',
  `sepay_code` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'SePay payment code',
  `sepay_gateway` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Bank gateway name',
  `sepay_transfer_type` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Transfer type (in/out)',
  `sepay_transfer_amount` decimal(19, 2) NULL DEFAULT NULL COMMENT 'Actual transfer amount',
  `sepay_account_number` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Bank account number',
  `sepay_sub_account` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Sub account',
  `sepay_accumulated` decimal(19, 2) NULL DEFAULT NULL COMMENT 'Account balance',
  `sepay_status` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'SePay status',
  `sepay_content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'Transaction content',
  `sepay_description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'Transaction description',
  `sepay_transaction_date` timestamp NULL DEFAULT NULL COMMENT 'Transaction date from bank',
  `sepay_raw_payload` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'Raw webhook payload from SePay',
  `return_url` varchar(512) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'URL sau khi thanh toán',
  `cancel_url` varchar(512) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'URL khi hủy thanh toán',
  `order_info` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT 'Order information',
  `expires_at` timestamp NULL DEFAULT NULL COMMENT 'Thời gian hết hạn payment (15 phút)',
  `completed_at` timestamp NULL DEFAULT NULL,
  `failed_at` timestamp NULL DEFAULT NULL,
  `cancelled_at` timestamp NULL DEFAULT NULL,
  `failure_code` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `failure_message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  `notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `normalized_order_number` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `payment_url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `qr_code_url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `sepay_transaction_id_out` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `payment_reference`(`payment_reference` ASC) USING BTREE,
  UNIQUE INDEX `UK_4jacl30fsqtdp5mhmg5wnvn7q`(`payment_reference` ASC) USING BTREE,
  UNIQUE INDEX `UK_2vy3oxuxp8lc34m9rbje4xfge`(`sepay_transaction_id` ASC) USING BTREE,
  INDEX `idx_payment_reference`(`payment_reference` ASC) USING BTREE,
  INDEX `idx_order_id`(`order_id` ASC) USING BTREE,
  INDEX `idx_order_number`(`order_number` ASC) USING BTREE,
  INDEX `idx_customer_user_id`(`customer_id` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  INDEX `idx_payment_method`(`payment_method` ASC) USING BTREE,
  INDEX `idx_sepay_order_code`(`sepay_order_code` ASC) USING BTREE,
  INDEX `idx_sepay_va_account`(`sepay_va_account` ASC) USING BTREE,
  INDEX `idx_sepay_transaction_id`(`sepay_transaction_id` ASC) USING BTREE,
  INDEX `idx_sepay_reference_code`(`sepay_reference_code` ASC) USING BTREE,
  INDEX `idx_expires_at`(`expires_at` ASC) USING BTREE,
  INDEX `idx_created_at`(`created_at` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4749 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of payments
-- ----------------------------
INSERT INTO `payments` VALUES (4719, 'ORD20251119-154207EE82BAF4', '3a8a6cf1-a8a5-4d6f-9df4-f0c0f7e4ddab', 'ORD20251119-154207EE82BAF4', NULL, 'longsxicam@gmail.com', 'Dao Nguyen Hoang', '0854975357', 200000.00, 'VND', 'SEPAY_VA', 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-19 15:57:10', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-19 15:42:10', '2025-11-19 15:42:10', 'ORD20251119154207EE82BAF4', '/payment/form?ref=ORD20251119154207EE82BAF4&amount=200000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=200000&des=ORD20251119154207EE82BAF4&template=compact&download=false', 'TXN-07C595933CC5');
INSERT INTO `payments` VALUES (4720, 'ORD20251119-17042197919327', '55ceabbe-5d04-4c29-b5ad-2343dbc0723b', 'ORD20251119-17042197919327', NULL, 'lequanghuy26012005@gmail.com', 'Huy Le', '0973136271', 30000.00, 'VND', 'SEPAY_VA', 'COMPLETED', NULL, NULL, NULL, NULL, '31342170', 'FT25323FHDMQ', NULL, 'OCB', 'in', 30000.00, '0101108021102005', 'SEPDNH65020', 0.00, 'PAID', 'ORD2025111917042197919327', 'BankAPINotify ORD2025111917042197919327', '2025-11-19 17:04:00', '{\"gateway\":\"OCB\",\"transactionDate\":\"2025-11-19 17:04:00\",\"accountNumber\":\"0101108021102005\",\"subAccount\":\"SEPDNH65020\",\"code\":null,\"content\":\"ORD2025111917042197919327\",\"transferType\":\"in\",\"description\":\"BankAPINotify ORD2025111917042197919327\",\"transferAmount\":30000,\"referenceCode\":\"FT25323FHDMQ\",\"accumulated\":0,\"id\":31342170}', NULL, NULL, NULL, '2025-11-19 17:19:25', '2025-11-19 17:05:00', NULL, NULL, NULL, NULL, NULL, '2025-11-19 17:04:25', '2025-11-19 17:05:00', 'ORD2025111917042197919327', '/payment/form?ref=ORD2025111917042197919327&amount=30000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=30000&des=ORD2025111917042197919327&template=compact&download=false', 'TXN-91478ADC6E93');
INSERT INTO `payments` VALUES (4721, 'ORD20251121-135933A843323D', '9a935419-a945-48c4-91d1-a0305d4f5a8f', 'ORD20251121-135933A843323D', NULL, 'lequanghuy26012005@gmail.com', 'Huy Le', '0973136271', 20000.00, 'VND', 'SEPAY_VA', 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-21 14:14:35', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-21 13:59:35', '2025-11-21 13:59:35', 'ORD20251121135933A843323D', '/payment/form?ref=ORD20251121135933A843323D&amount=20000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=20000&des=ORD20251121135933A843323D&template=compact&download=false', 'TXN-26687C5F5117');
INSERT INTO `payments` VALUES (4722, 'ORD20251121-224739A577C162', '13771474-6259-48e8-a120-6f8572a53643', 'ORD20251121-224739A577C162', NULL, 'water5ngan@gmail.com', 'Huy Lê', '0973136271', 20000.00, 'VND', 'SEPAY_VA', 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-21 23:02:44', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-21 22:47:44', '2025-11-21 22:47:44', 'ORD20251121224739A577C162', '/payment/form?ref=ORD20251121224739A577C162&amount=20000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=20000&des=ORD20251121224739A577C162&template=compact&download=false', 'TXN-258D5FBF4B08');
INSERT INTO `payments` VALUES (4723, 'ORD20251121-2308287DCABA0A', '78717b31-baa0-4189-bb16-d04e55329b15', 'ORD20251121-2308287DCABA0A', NULL, 'water5ngan@gmail.com', 'Huy Lê', '0973136271', 20000.00, 'VND', 'SEPAY_VA', 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-21 23:23:29', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-21 23:08:30', '2025-11-21 23:08:30', 'ORD202511212308287DCABA0A', '/payment/form?ref=ORD202511212308287DCABA0A&amount=20000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=20000&des=ORD202511212308287DCABA0A&template=compact&download=false', 'TXN-7525584E1909');
INSERT INTO `payments` VALUES (4724, 'ORD20251122-161828ECD7D5C6', 'd0ee9c64-8cc0-4240-8390-dde957af7fb1', 'ORD20251122-161828ECD7D5C6', NULL, 'water5ngan@gmail.com', 'Huy Lê', '0973136271', 20000.00, 'VND', 'SEPAY_VA', 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-22 16:33:38', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-22 16:18:38', '2025-11-22 16:18:38', 'ORD20251122161828ECD7D5C6', '/payment/form?ref=ORD20251122161828ECD7D5C6&amount=20000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=20000&des=ORD20251122161828ECD7D5C6&template=compact&download=false', 'TXN-C46C6D14BA20');
INSERT INTO `payments` VALUES (4725, 'ORD20251122-162027EFD5F04D', '26959b06-f863-41aa-8f2e-50696557e6b5', 'ORD20251122-162027EFD5F04D', NULL, 'water5ngan@gmail.com', 'Huy Lê', '0973136271', 20000.00, 'VND', 'SEPAY_VA', 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-22 16:35:30', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-22 16:20:30', '2025-11-22 16:20:30', 'ORD20251122162027EFD5F04D', '/payment/form?ref=ORD20251122162027EFD5F04D&amount=20000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=20000&des=ORD20251122162027EFD5F04D&template=compact&download=false', 'TXN-DFC8AB148ABD');
INSERT INTO `payments` VALUES (4726, 'ORD20251122-170324F2150C1A', '84e2b3b6-97ca-488b-976c-817e1be982ec', 'ORD20251122-170324F2150C1A', NULL, 'water5ngan@gmail.com', 'Huy Lê', '0973136271', 20000.00, 'VND', 'SEPAY_VA', 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-22 17:18:32', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-22 17:03:32', '2025-11-22 17:03:32', 'ORD20251122170324F2150C1A', '/payment/form?ref=ORD20251122170324F2150C1A&amount=20000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=20000&des=ORD20251122170324F2150C1A&template=compact&download=false', 'TXN-BC70FB11A69A');
INSERT INTO `payments` VALUES (4727, 'ORD20251122-17263502070A69', 'c3219b6d-8830-4677-8d83-055fe76143cf', 'ORD20251122-17263502070A69', NULL, 'water5ngan@gmail.com', 'Huy Lê', '0973136271', 20000.00, 'VND', 'SEPAY_VA', 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-22 17:41:44', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-22 17:26:44', '2025-11-22 17:26:44', 'ORD2025112217263502070A69', '/payment/form?ref=ORD2025112217263502070A69&amount=20000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=20000&des=ORD2025112217263502070A69&template=compact&download=false', 'TXN-16AD7599FFE7');
INSERT INTO `payments` VALUES (4728, 'ORD20251122-22164152E2BFB4', '7f7d7970-e977-47c1-b3d9-3f28212b0e33', 'ORD20251122-22164152E2BFB4', NULL, 'water5ngan@gmail.com', 'Huy Lê', '0973136271', 10000.00, 'VND', 'SEPAY_VA', 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-22 22:31:50', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-22 22:16:50', '2025-11-22 22:16:50', 'ORD2025112222164152E2BFB4', '/payment/form?ref=ORD2025112222164152E2BFB4&amount=10000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=10000&des=ORD2025112222164152E2BFB4&template=compact&download=false', 'TXN-15EFCF3FDC39');
INSERT INTO `payments` VALUES (4729, 'ORD20251122-23140163E7C0C7', '8f18dfe1-3438-4177-a9f9-7ad7bc2a3d52', 'ORD20251122-23140163E7C0C7', NULL, 'water5ngan@gmail.com', 'Huy Lê', '0973136271', 10000.00, 'VND', 'SEPAY_VA', 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-22 23:29:04', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-22 23:14:04', '2025-11-22 23:14:04', 'ORD2025112223140163E7C0C7', '/payment/form?ref=ORD2025112223140163E7C0C7&amount=10000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=10000&des=ORD2025112223140163E7C0C7&template=compact&download=false', 'TXN-7A0B28EDE235');
INSERT INTO `payments` VALUES (4730, 'ORD20251123-10335771E3186B', 'cf1e272a-7972-485f-8264-508a08980f0c', 'ORD20251123-10335771E3186B', NULL, 'lequanghuy26012005@gmail.com', 'Huy Le', '0973136271', 40000.00, 'VND', 'SEPAY_VA', 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-23 10:49:02', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-23 10:34:02', '2025-11-23 10:34:02', 'ORD2025112310335771E3186B', '/payment/form?ref=ORD2025112310335771E3186B&amount=40000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=40000&des=ORD2025112310335771E3186B&template=compact&download=false', 'TXN-202DDAF5DE95');
INSERT INTO `payments` VALUES (4731, 'ORD20251123-11064609B995B7', 'edb2aa98-8062-4c1c-a264-45f31a697646', 'ORD20251123-11064609B995B7', NULL, 'lequanghuy26012005@gmail.com', 'Huy Le', '0973136271', 40000.00, 'VND', 'SEPAY_VA', 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-23 11:21:52', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-23 11:06:52', '2025-11-23 11:06:52', 'ORD2025112311064609B995B7', '/payment/form?ref=ORD2025112311064609B995B7&amount=40000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=40000&des=ORD2025112311064609B995B7&template=compact&download=false', 'TXN-2356F6571A13');
INSERT INTO `payments` VALUES (4732, 'ORD20251123-1134465BC97B9F', 'c1cb6ed7-d0fb-4e07-84fc-76788a41b454', 'ORD20251123-1134465BC97B9F', NULL, 'lequanghuy26012005@gmail.com', 'Huy Le', '0973136271', 40000.00, 'VND', 'SEPAY_VA', 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-23 11:49:51', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-23 11:34:52', '2025-11-23 11:34:52', 'ORD202511231134465BC97B9F', '/payment/form?ref=ORD202511231134465BC97B9F&amount=40000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=40000&des=ORD202511231134465BC97B9F&template=compact&download=false', 'TXN-E287A5B7EE6F');
INSERT INTO `payments` VALUES (4733, 'ORD20251123-1213383AAACC46', '74a4c74a-9722-4c77-9b65-6e3b8d0c6eb9', 'ORD20251123-1213383AAACC46', NULL, 'lequanghuy26012005@gmail.com', 'Huy Le', '0973136271', 40000.00, 'VND', 'SEPAY_VA', 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-23 12:28:41', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-23 12:13:41', '2025-11-23 12:13:41', 'ORD202511231213383AAACC46', '/payment/form?ref=ORD202511231213383AAACC46&amount=40000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=40000&des=ORD202511231213383AAACC46&template=compact&download=false', 'TXN-3D76A2E823AF');
INSERT INTO `payments` VALUES (4734, 'ORD20251123-1247098240A68E', '4060eec5-a6f5-487d-95b7-ad8407432af1', 'ORD20251123-1247098240A68E', NULL, 'lequanghuy26012005@gmail.com', 'Huy Lê', '0973136271', 40000.00, 'VND', 'SEPAY_VA', 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-23 13:02:14', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-23 12:47:14', '2025-11-23 12:47:14', 'ORD202511231247098240A68E', '/payment/form?ref=ORD202511231247098240A68E&amount=40000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=40000&des=ORD202511231247098240A68E&template=compact&download=false', 'TXN-976FE18D0DB6');
INSERT INTO `payments` VALUES (4735, 'ORD20251123-13231564FB3CD7', 'ef0e6db0-4f77-47ac-93cd-efb84ee22f2f', 'ORD20251123-13231564FB3CD7', NULL, 'lequanghuy26012005@gmail.com', 'Huy Le', '0973136271', 30000.00, 'VND', 'SEPAY_VA', 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-23 13:38:18', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-23 13:23:18', '2025-11-23 13:23:18', 'ORD2025112313231564FB3CD7', '/payment/form?ref=ORD2025112313231564FB3CD7&amount=30000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=30000&des=ORD2025112313231564FB3CD7&template=compact&download=false', 'TXN-641D5056B4BF');
INSERT INTO `payments` VALUES (4736, 'ORD20251123-16274408A12EE3', '4192c477-f938-49c1-a5cd-927f4ad7aeb8', 'ORD20251123-16274408A12EE3', NULL, 'dhoang1234sp@gmail.com', 'Hoàng Đào Nguyễn', '0854975357', 20000.00, 'VND', 'SEPAY_VA', 'COMPLETED', NULL, NULL, NULL, NULL, '31983822', 'FT25328FZ1J5', NULL, 'OCB', 'in', 20000.00, '0101108021102005', 'SEPDNH65020', 0.00, 'PAID', 'ORD2025112316274408A12EE3', 'BankAPINotify ORD2025112316274408A12EE3', '2025-11-23 16:28:00', '{\"gateway\":\"OCB\",\"transactionDate\":\"2025-11-23 16:28:00\",\"accountNumber\":\"0101108021102005\",\"subAccount\":\"SEPDNH65020\",\"code\":null,\"content\":\"ORD2025112316274408A12EE3\",\"transferType\":\"in\",\"description\":\"BankAPINotify ORD2025112316274408A12EE3\",\"transferAmount\":20000,\"referenceCode\":\"FT25328FZ1J5\",\"accumulated\":0,\"id\":31983822}', NULL, NULL, NULL, '2025-11-23 16:42:45', '2025-11-23 16:30:23', NULL, NULL, NULL, NULL, NULL, '2025-11-23 16:27:45', '2025-11-23 16:30:23', 'ORD2025112316274408A12EE3', '/payment/form?ref=ORD2025112316274408A12EE3&amount=20000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=20000&des=ORD2025112316274408A12EE3&template=compact&download=false', 'TXN-EB4D733ED3EB');
INSERT INTO `payments` VALUES (4737, 'ORD20251123-1645333D42F8FB', '2c7cb214-a945-422e-9857-5ceab32b2e22', 'ORD20251123-1645333D42F8FB', NULL, 'dhoang1234sp@gmail.com', 'Hoàng Đào Nguyễn', '0854975357', 30000.00, 'VND', 'SEPAY_VA', 'COMPLETED', NULL, NULL, NULL, NULL, '31986621', 'FT25328TVH9Y', NULL, 'OCB', 'in', 30000.00, '0101108021102005', 'SEPDNH65020', 0.00, 'PAID', 'ORD202511231645333D42F8FB', 'BankAPINotify ORD202511231645333D42F8FB', '2025-11-23 16:45:00', '{\"gateway\":\"OCB\",\"transactionDate\":\"2025-11-23 16:45:00\",\"accountNumber\":\"0101108021102005\",\"subAccount\":\"SEPDNH65020\",\"code\":null,\"content\":\"ORD202511231645333D42F8FB\",\"transferType\":\"in\",\"description\":\"BankAPINotify ORD202511231645333D42F8FB\",\"transferAmount\":30000,\"referenceCode\":\"FT25328TVH9Y\",\"accumulated\":0,\"id\":31986621}', NULL, NULL, NULL, '2025-11-23 17:00:33', '2025-11-23 16:45:57', NULL, NULL, NULL, NULL, NULL, '2025-11-23 16:45:33', '2025-11-23 16:45:57', 'ORD202511231645333D42F8FB', '/payment/form?ref=ORD202511231645333D42F8FB&amount=30000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=30000&des=ORD202511231645333D42F8FB&template=compact&download=false', 'TXN-C92145AB857D');
INSERT INTO `payments` VALUES (4738, 'ORD20251123-164748D0A1684A', 'f9ceeb32-ed2e-43f4-933f-5972643d6c4b', 'ORD20251123-164748D0A1684A', NULL, 'dhoang1234sp@gmail.com', 'Hoàng Đào Nguyễn', '0854975357', 20000.00, 'VND', 'SEPAY_VA', 'COMPLETED', NULL, NULL, NULL, NULL, '31987034', 'FT25328QW13K', NULL, 'OCB', 'in', 20000.00, '0101108021102005', 'SEPDNH65020', 0.00, 'PAID', 'ORD20251123164748D0A1684A', 'BankAPINotify ORD20251123164748D0A1684A', '2025-11-23 16:48:00', '{\"gateway\":\"OCB\",\"transactionDate\":\"2025-11-23 16:48:00\",\"accountNumber\":\"0101108021102005\",\"subAccount\":\"SEPDNH65020\",\"code\":null,\"content\":\"ORD20251123164748D0A1684A\",\"transferType\":\"in\",\"description\":\"BankAPINotify ORD20251123164748D0A1684A\",\"transferAmount\":20000,\"referenceCode\":\"FT25328QW13K\",\"accumulated\":0,\"id\":31987034}', NULL, NULL, NULL, '2025-11-23 17:02:49', '2025-11-23 16:48:09', NULL, NULL, NULL, NULL, NULL, '2025-11-23 16:47:49', '2025-11-23 16:48:09', 'ORD20251123164748D0A1684A', '/payment/form?ref=ORD20251123164748D0A1684A&amount=20000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=20000&des=ORD20251123164748D0A1684A&template=compact&download=false', 'TXN-D334C9A62329');
INSERT INTO `payments` VALUES (4739, 'ORD20251123-165121DF5B30C1', '14aa1aa7-7137-4c30-bd26-002907c35dbf', 'ORD20251123-165121DF5B30C1', NULL, 'dhoang1234sp@gmail.com', 'Hoàng Đào Nguyễn', '0825796387', 20000.00, 'VND', 'SEPAY_VA', 'COMPLETED', NULL, NULL, NULL, NULL, '31987753', 'FT25328W5PDM', NULL, 'OCB', 'in', 20000.00, '0101108021102005', 'SEPDNH65020', 0.00, 'PAID', 'ORD20251123165121DF5B30C1', 'BankAPINotify ORD20251123165121DF5B30C1', '2025-11-23 16:52:00', '{\"gateway\":\"OCB\",\"transactionDate\":\"2025-11-23 16:52:00\",\"accountNumber\":\"0101108021102005\",\"subAccount\":\"SEPDNH65020\",\"code\":null,\"content\":\"ORD20251123165121DF5B30C1\",\"transferType\":\"in\",\"description\":\"BankAPINotify ORD20251123165121DF5B30C1\",\"transferAmount\":20000,\"referenceCode\":\"FT25328W5PDM\",\"accumulated\":0,\"id\":31987753}', NULL, NULL, NULL, '2025-11-23 17:06:21', '2025-11-23 16:52:17', NULL, NULL, NULL, NULL, NULL, '2025-11-23 16:51:21', '2025-11-23 16:52:17', 'ORD20251123165121DF5B30C1', '/payment/form?ref=ORD20251123165121DF5B30C1&amount=20000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=20000&des=ORD20251123165121DF5B30C1&template=compact&download=false', 'TXN-31E4758472F4');
INSERT INTO `payments` VALUES (4740, 'ORD20251123-1706399B7E6DBB', 'fd13264e-906e-435d-96f3-3cf4c181d5b8', 'ORD20251123-1706399B7E6DBB', NULL, 'dhoang1234sp@gmail.com', 'Hoàng Đào Nguyễn', '0823388468', 30000.00, 'VND', 'SEPAY_VA', 'COMPLETED', NULL, NULL, NULL, NULL, '31990584', 'FT25328WHBQD', NULL, 'OCB', 'in', 30000.00, '0101108021102005', 'SEPDNH65020', 0.00, 'PAID', 'ORD202511231706399B7E6DBB', 'BankAPINotify ORD202511231706399B7E6DBB', '2025-11-23 17:07:00', '{\"gateway\":\"OCB\",\"transactionDate\":\"2025-11-23 17:07:00\",\"accountNumber\":\"0101108021102005\",\"subAccount\":\"SEPDNH65020\",\"code\":null,\"content\":\"ORD202511231706399B7E6DBB\",\"transferType\":\"in\",\"description\":\"BankAPINotify ORD202511231706399B7E6DBB\",\"transferAmount\":30000,\"referenceCode\":\"FT25328WHBQD\",\"accumulated\":0,\"id\":31990584}', NULL, NULL, NULL, '2025-11-23 17:21:40', '2025-11-23 17:07:02', NULL, NULL, NULL, NULL, NULL, '2025-11-23 17:06:40', '2025-11-23 17:07:02', 'ORD202511231706399B7E6DBB', '/payment/form?ref=ORD202511231706399B7E6DBB&amount=30000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=30000&des=ORD202511231706399B7E6DBB&template=compact&download=false', 'TXN-F9025E323B80');
INSERT INTO `payments` VALUES (4741, 'ORD20251123-171242B2F1F77C', 'b250fb26-acc3-45a0-b8b3-35796775a5da', 'ORD20251123-171242B2F1F77C', NULL, 'dhoang1234sp@gmail.com', 'Hoàng Đào Nguyễn', '0854975357', 30000.00, 'VND', 'SEPAY_VA', 'COMPLETED', NULL, NULL, NULL, NULL, '31991536', 'FT25328WND4N', NULL, 'OCB', 'in', 30000.00, '0101108021102005', 'SEPDNH65020', 0.00, 'PAID', 'ORD20251123171242B2F1F77C', 'BankAPINotify ORD20251123171242B2F1F77C', '2025-11-23 17:13:00', '{\"gateway\":\"OCB\",\"transactionDate\":\"2025-11-23 17:13:00\",\"accountNumber\":\"0101108021102005\",\"subAccount\":\"SEPDNH65020\",\"code\":null,\"content\":\"ORD20251123171242B2F1F77C\",\"transferType\":\"in\",\"description\":\"BankAPINotify ORD20251123171242B2F1F77C\",\"transferAmount\":30000,\"referenceCode\":\"FT25328WND4N\",\"accumulated\":0,\"id\":31991536}', NULL, NULL, NULL, '2025-11-23 17:27:43', '2025-11-23 17:13:03', NULL, NULL, NULL, NULL, NULL, '2025-11-23 17:12:43', '2025-11-23 17:13:03', 'ORD20251123171242B2F1F77C', '/payment/form?ref=ORD20251123171242B2F1F77C&amount=30000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=30000&des=ORD20251123171242B2F1F77C&template=compact&download=false', 'TXN-65E0387CFB43');
INSERT INTO `payments` VALUES (4742, 'ORD20251123-171636288F9970', '4c0ee937-cc29-40ad-8037-7df86919c558', 'ORD20251123-171636288F9970', NULL, 'dhoang1234sp@gmail.com', 'Hoàng Đào Nguyễn', '0854975357', 30000.00, 'VND', 'SEPAY_VA', 'COMPLETED', NULL, NULL, NULL, NULL, '31992218', 'FT25328J8GCB', NULL, 'OCB', 'in', 30000.00, '0101108021102005', 'SEPDNH65020', 0.00, 'PAID', 'ORD20251123171636288F9970', 'BankAPINotify ORD20251123171636288F9970', '2025-11-23 17:16:00', '{\"gateway\":\"OCB\",\"transactionDate\":\"2025-11-23 17:16:00\",\"accountNumber\":\"0101108021102005\",\"subAccount\":\"SEPDNH65020\",\"code\":null,\"content\":\"ORD20251123171636288F9970\",\"transferType\":\"in\",\"description\":\"BankAPINotify ORD20251123171636288F9970\",\"transferAmount\":30000,\"referenceCode\":\"FT25328J8GCB\",\"accumulated\":0,\"id\":31992218}', NULL, NULL, NULL, '2025-11-23 17:31:36', '2025-11-23 17:16:53', NULL, NULL, NULL, NULL, NULL, '2025-11-23 17:16:36', '2025-11-23 17:16:53', 'ORD20251123171636288F9970', '/payment/form?ref=ORD20251123171636288F9970&amount=30000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=30000&des=ORD20251123171636288F9970&template=compact&download=false', 'TXN-7C9F15C05064');
INSERT INTO `payments` VALUES (4743, 'ORD20251123-172149BE31E710', '03d935c0-774f-4871-8b13-f948645a43dd', 'ORD20251123-172149BE31E710', NULL, 'dhoang1234sp@gmail.com', 'Hoàng Đào Nguyễn', '0823388468', 30000.00, 'VND', 'SEPAY_VA', 'COMPLETED', NULL, NULL, NULL, NULL, '31993092', 'FT25328WF734', NULL, 'OCB', 'in', 30000.00, '0101108021102005', 'SEPDNH65020', 0.00, 'PAID', 'ORD20251123172149BE31E710', 'BankAPINotify ORD20251123172149BE31E710', '2025-11-23 17:22:00', '{\"gateway\":\"OCB\",\"transactionDate\":\"2025-11-23 17:22:00\",\"accountNumber\":\"0101108021102005\",\"subAccount\":\"SEPDNH65020\",\"code\":null,\"content\":\"ORD20251123172149BE31E710\",\"transferType\":\"in\",\"description\":\"BankAPINotify ORD20251123172149BE31E710\",\"transferAmount\":30000,\"referenceCode\":\"FT25328WF734\",\"accumulated\":0,\"id\":31993092}', NULL, NULL, NULL, '2025-11-23 17:36:50', '2025-11-23 17:22:09', NULL, NULL, NULL, NULL, NULL, '2025-11-23 17:21:50', '2025-11-23 17:22:09', 'ORD20251123172149BE31E710', '/payment/form?ref=ORD20251123172149BE31E710&amount=30000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=30000&des=ORD20251123172149BE31E710&template=compact&download=false', 'TXN-EA973194A767');
INSERT INTO `payments` VALUES (4744, 'ORD20251123-17252040CC8FB1', '8da42d70-7d20-40ab-9a3a-b2b97c3c1f15', 'ORD20251123-17252040CC8FB1', NULL, 'dhoang1234sp@gmail.com', 'Hoàng Đào Nguyễn', '0854975357', 20000.00, 'VND', 'SEPAY_VA', 'COMPLETED', NULL, NULL, NULL, NULL, '31993663', 'FT253284NC4K', NULL, 'OCB', 'in', 20000.00, '0101108021102005', 'SEPDNH65020', 0.00, 'PAID', 'ORD2025112317252040CC8FB1', 'BankAPINotify ORD2025112317252040CC8FB1', '2025-11-23 17:25:00', '{\"gateway\":\"OCB\",\"transactionDate\":\"2025-11-23 17:25:00\",\"accountNumber\":\"0101108021102005\",\"subAccount\":\"SEPDNH65020\",\"code\":null,\"content\":\"ORD2025112317252040CC8FB1\",\"transferType\":\"in\",\"description\":\"BankAPINotify ORD2025112317252040CC8FB1\",\"transferAmount\":20000,\"referenceCode\":\"FT253284NC4K\",\"accumulated\":0,\"id\":31993663}', NULL, NULL, NULL, '2025-11-23 17:40:21', '2025-11-23 17:25:40', NULL, NULL, NULL, NULL, NULL, '2025-11-23 17:25:21', '2025-11-23 17:25:40', 'ORD2025112317252040CC8FB1', '/payment/form?ref=ORD2025112317252040CC8FB1&amount=20000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=20000&des=ORD2025112317252040CC8FB1&template=compact&download=false', 'TXN-CA891E12B18E');
INSERT INTO `payments` VALUES (4745, 'ORD20251123-172826545C61EA', '65d01039-7529-4e4b-a46d-7991c2fdb75b', 'ORD20251123-172826545C61EA', NULL, 'dhoang1234sp@gmail.com', 'Hoàng Đào Nguyễn', '0854975357', 30000.00, 'VND', 'SEPAY_VA', 'COMPLETED', NULL, NULL, NULL, NULL, '31994160', 'FT253285C5N1', NULL, 'OCB', 'in', 30000.00, '0101108021102005', 'SEPDNH65020', 0.00, 'PAID', 'ORD20251123172826545C61EA', 'BankAPINotify ORD20251123172826545C61EA', '2025-11-23 17:28:00', '{\"gateway\":\"OCB\",\"transactionDate\":\"2025-11-23 17:28:00\",\"accountNumber\":\"0101108021102005\",\"subAccount\":\"SEPDNH65020\",\"code\":null,\"content\":\"ORD20251123172826545C61EA\",\"transferType\":\"in\",\"description\":\"BankAPINotify ORD20251123172826545C61EA\",\"transferAmount\":30000,\"referenceCode\":\"FT253285C5N1\",\"accumulated\":0,\"id\":31994160}', NULL, NULL, NULL, '2025-11-23 17:43:26', '2025-11-23 17:28:42', NULL, NULL, NULL, NULL, NULL, '2025-11-23 17:28:26', '2025-11-23 17:28:42', 'ORD20251123172826545C61EA', '/payment/form?ref=ORD20251123172826545C61EA&amount=30000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=30000&des=ORD20251123172826545C61EA&template=compact&download=false', 'TXN-CA105C7A80A8');
INSERT INTO `payments` VALUES (4746, 'ORD20251123-1734463BDB1EFE', 'b6d67bb4-5046-4468-b16f-6d5e5794f58e', 'ORD20251123-1734463BDB1EFE', NULL, 'dhoang1234sp@gmail.com', 'Hoàng Đào Nguyễn', '0823388468', 50000.00, 'VND', 'SEPAY_VA', 'COMPLETED', NULL, NULL, NULL, NULL, '31995231', 'FT25328SFVFL', NULL, 'OCB', 'in', 50000.00, '0101108021102005', 'SEPDNH65020', 0.00, 'PAID', 'ORD202511231734463BDB1EFE', 'BankAPINotify ORD202511231734463BDB1EFE', '2025-11-23 17:35:00', '{\"gateway\":\"OCB\",\"transactionDate\":\"2025-11-23 17:35:00\",\"accountNumber\":\"0101108021102005\",\"subAccount\":\"SEPDNH65020\",\"code\":null,\"content\":\"ORD202511231734463BDB1EFE\",\"transferType\":\"in\",\"description\":\"BankAPINotify ORD202511231734463BDB1EFE\",\"transferAmount\":50000,\"referenceCode\":\"FT25328SFVFL\",\"accumulated\":0,\"id\":31995231}', NULL, NULL, NULL, '2025-11-23 17:49:47', '2025-11-23 17:35:01', NULL, NULL, NULL, NULL, NULL, '2025-11-23 17:34:47', '2025-11-23 17:35:01', 'ORD202511231734463BDB1EFE', '/payment/form?ref=ORD202511231734463BDB1EFE&amount=50000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=50000&des=ORD202511231734463BDB1EFE&template=compact&download=false', 'TXN-8FA3AFDD9233');
INSERT INTO `payments` VALUES (4747, 'ORD20251123-1743131AB51944', '00400b48-bdfc-404f-8c5a-9390c42fad9a', 'ORD20251123-1743131AB51944', NULL, 'dhoang1234sp@gmail.com', 'Hoàng Đào Nguyễn', '0854975357', 70000.00, 'VND', 'SEPAY_VA', 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-23 17:58:13', NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-23 17:43:13', '2025-11-23 17:43:13', 'ORD202511231743131AB51944', '/payment/form?ref=ORD202511231743131AB51944&amount=70000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=70000&des=ORD202511231743131AB51944&template=compact&download=false', 'TXN-715CF883A743');
INSERT INTO `payments` VALUES (4748, 'ORD20251123-1743195C250B01', '81ab35f7-b54c-41bb-814f-7c7ed3b50a5e', 'ORD20251123-1743195C250B01', NULL, 'dhoang1234sp@gmail.com', 'Hoàng Đào Nguyễn', '0825796387', 70000.00, 'VND', 'SEPAY_VA', 'COMPLETED', NULL, NULL, NULL, NULL, '31996647', 'FT25328ZTMW4', NULL, 'OCB', 'in', 70000.00, '0101108021102005', 'SEPDNH65020', 0.00, 'PAID', 'ORD202511231743195C250B01', 'BankAPINotify ORD202511231743195C250B01', '2025-11-23 17:43:00', '{\"gateway\":\"OCB\",\"transactionDate\":\"2025-11-23 17:43:00\",\"accountNumber\":\"0101108021102005\",\"subAccount\":\"SEPDNH65020\",\"code\":null,\"content\":\"ORD202511231743195C250B01\",\"transferType\":\"in\",\"description\":\"BankAPINotify ORD202511231743195C250B01\",\"transferAmount\":70000,\"referenceCode\":\"FT25328ZTMW4\",\"accumulated\":0,\"id\":31996647}', NULL, NULL, NULL, '2025-11-23 17:58:20', '2025-11-23 17:43:39', NULL, NULL, NULL, NULL, NULL, '2025-11-23 17:43:20', '2025-11-23 17:43:39', 'ORD202511231743195C250B01', '/payment/form?ref=ORD202511231743195C250B01&amount=70000', 'https://qr.sepay.vn/img?acc=SEPDNH65020&bank=OCB&amount=70000&des=ORD202511231743195C250B01&template=compact&download=false', 'TXN-4DC924ABC0E9');

-- ----------------------------
-- Table structure for payout_requests
-- ----------------------------
DROP TABLE IF EXISTS `payout_requests`;
CREATE TABLE `payout_requests`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `bank_account_holder` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `bank_account_info` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  `bank_account_number` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `bank_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `completed_at` datetime(6) NULL DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `currency` varchar(8) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `event_id` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `event_title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `failed_at` datetime(6) NULL DEFAULT NULL,
  `failure_reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  `net_payout_amount` decimal(19, 2) NOT NULL,
  `organizer_email` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `organizer_id` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `organizer_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `payout_request_id` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `platform_fee` decimal(19, 2) NOT NULL,
  `platform_fee_rate` decimal(5, 4) NULL DEFAULT NULL,
  `sepay_payout_transaction_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `sepay_raw_payload` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  `sepay_status` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `status` enum('PENDING','PROCESSING','COMPLETED','FAILED','CANCELLED') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `total_revenue` decimal(19, 2) NOT NULL,
  `updated_at` datetime(6) NULL DEFAULT NULL,
  `admin_note` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `UK_lvj4b75kowm0uhto1svbn3pwl`(`payout_request_id` ASC) USING BTREE,
  UNIQUE INDEX `UK_s3kt0th59xo0d5ncfoy9u7b9p`(`sepay_payout_transaction_id` ASC) USING BTREE,
  INDEX `idx_payout_event_id`(`event_id` ASC) USING BTREE,
  INDEX `idx_payout_organizer_id`(`organizer_id` ASC) USING BTREE,
  INDEX `idx_payout_status`(`status` ASC) USING BTREE,
  INDEX `idx_payout_sepay_txn_id`(`sepay_payout_transaction_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of payout_requests
-- ----------------------------

-- ----------------------------
-- Table structure for refunds
-- ----------------------------
DROP TABLE IF EXISTS `refunds`;
CREATE TABLE `refunds`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `amount` decimal(19, 2) NOT NULL,
  `completed_at` datetime(6) NULL DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `currency` varchar(8) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `customer_email` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `customer_id` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `customer_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `failed_at` datetime(6) NULL DEFAULT NULL,
  `order_id` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  `sepay_raw_payload` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  `sepay_refund_transaction_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `sepay_status` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `status` enum('PENDING','PROCESSING','COMPLETED','FAILED') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ticket_id` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `updated_at` datetime(6) NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `UK_p7ndixp01dbuni9trifkudrfs`(`sepay_refund_transaction_id` ASC) USING BTREE,
  INDEX `idx_refund_ticket_id`(`ticket_id` ASC) USING BTREE,
  INDEX `idx_refund_order_id`(`order_id` ASC) USING BTREE,
  INDEX `idx_refund_customer_id`(`customer_id` ASC) USING BTREE,
  INDEX `idx_refund_status`(`status` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of refunds
-- ----------------------------

SET FOREIGN_KEY_CHECKS = 1;
