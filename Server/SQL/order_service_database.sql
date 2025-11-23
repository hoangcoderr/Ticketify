/*
 Navicat Premium Dump SQL

 Source Server         : DockerDB
 Source Server Type    : MySQL
 Source Server Version : 80044 (8.0.44)
 Source Host           : localhost:3307
 Source Schema         : order_service

 Target Server Type    : MySQL
 Target Server Version : 80044 (8.0.44)
 File Encoding         : 65001

 Date: 23/11/2025 17:55:25
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for order_items
-- ----------------------------
DROP TABLE IF EXISTS `order_items`;
CREATE TABLE `order_items`  (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `order_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ticket_type_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ticket_type_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `unit_price` decimal(15, 2) NOT NULL,
  `quantity` int NOT NULL DEFAULT 0,
  `total_price` decimal(15, 2) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_order_id`(`order_id` ASC) USING BTREE,
  INDEX `idx_ticket_type_id`(`ticket_type_id` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of order_items
-- ----------------------------
INSERT INTO `order_items` VALUES ('03d3c6db-9fa7-4e2a-897b-51a08ebade72', '55ceabbe-5d04-4c29-b5ad-2343dbc0723b', 'TKT005', 'Vé VIP (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('0b39d531-2431-461a-8c32-d42ec1e3733d', '14aa1aa7-7137-4c30-bd26-002907c35dbf', 'TKT007', 'Vé Premium (Workshop)', 10000.00, 2, 20000.00);
INSERT INTO `order_items` VALUES ('0b8b3086-1477-45b0-bb2a-d1e0af962db5', '74a4c74a-9722-4c77-9b65-6e3b8d0c6eb9', 'TKT005', 'Vé VIP (Phiên Chiều)', 10000.00, 2, 20000.00);
INSERT INTO `order_items` VALUES ('0cda8f88-9299-4a25-af63-6bdac1b3ced0', '84e2b3b6-97ca-488b-976c-817e1be982ec', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('12fbc20d-69ce-40ce-b7a4-ba205012c690', '7f7d7970-e977-47c1-b3d9-3f28212b0e33', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('1a1fb864-4bbd-4f79-8560-f906f2b96801', '26959b06-f863-41aa-8f2e-50696557e6b5', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('1b1a3b0c-cf9e-4183-b3ea-d616e4d27dc0', 'd0ee9c64-8cc0-4240-8390-dde957af7fb1', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('1b4aed71-eecf-47c1-8aaa-3e7068be55f8', '55ceabbe-5d04-4c29-b5ad-2343dbc0723b', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 2, 20000.00);
INSERT INTO `order_items` VALUES ('1f56445d-3ac0-46c3-9dca-54f484023b62', '8da42d70-7d20-40ab-9a3a-b2b97c3c1f15', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 2, 20000.00);
INSERT INTO `order_items` VALUES ('2029499e-e3f4-431c-854a-429e3d872659', '74a4c74a-9722-4c77-9b65-6e3b8d0c6eb9', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 2, 20000.00);
INSERT INTO `order_items` VALUES ('214a9450-68b2-44fe-8919-0159fcae950b', 'edb2aa98-8062-4c1c-a264-45f31a697646', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 2, 20000.00);
INSERT INTO `order_items` VALUES ('26939e3b-78d7-4198-9ec2-a9dfea579e18', 'd0ee9c64-8cc0-4240-8390-dde957af7fb1', 'TKT005', 'Vé VIP (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('2da21544-a40d-49ae-8b98-62b8bff29183', 'f9ceeb32-ed2e-43f4-933f-5972643d6c4b', 'TKT007', 'Vé Premium (Workshop)', 10000.00, 2, 20000.00);
INSERT INTO `order_items` VALUES ('2f09dd6b-4428-45b4-893a-3a5f7c7a53ae', 'ef0e6db0-4f77-47ac-93cd-efb84ee22f2f', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 2, 20000.00);
INSERT INTO `order_items` VALUES ('392c69e9-2c10-4d55-86c4-5fc3eba75b85', 'fd13264e-906e-435d-96f3-3cf4c181d5b8', 'TKT007', 'Vé Premium (Workshop)', 10000.00, 3, 30000.00);
INSERT INTO `order_items` VALUES ('3bb7ef5b-157e-4f7c-b3b7-e85f35d8e43c', '4c0ee937-cc29-40ad-8037-7df86919c558', 'TKT007', 'Vé Premium (Workshop)', 10000.00, 3, 30000.00);
INSERT INTO `order_items` VALUES ('4084e6f9-9358-45e9-a7f5-eb2162a2aab1', 'cf1e272a-7972-485f-8264-508a08980f0c', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 2, 20000.00);
INSERT INTO `order_items` VALUES ('4a7ec896-fb39-4bd0-91d3-495bce34cf83', '81ab35f7-b54c-41bb-814f-7c7ed3b50a5e', 'TKT005', 'Vé VIP (Phiên Chiều)', 10000.00, 3, 30000.00);
INSERT INTO `order_items` VALUES ('4fcc7c6c-0c37-408c-acac-95323e2e6dbd', '65d01039-7529-4e4b-a46d-7991c2fdb75b', 'TKT005', 'Vé VIP (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('5210c696-23d4-4be7-a63e-6644d37a4357', '8f18dfe1-3438-4177-a9f9-7ad7bc2a3d52', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('53c0bc42-c3c4-4b54-b96a-0b82f57c43e4', '2c7cb214-a945-422e-9857-5ceab32b2e22', 'TKT007', 'Vé Premium (Workshop)', 10000.00, 3, 30000.00);
INSERT INTO `order_items` VALUES ('55be2d10-4063-425e-8fd0-df748131d96c', '4192c477-f938-49c1-a5cd-927f4ad7aeb8', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('78c2a989-bdd4-4bec-b6ae-ff34509b93e5', 'b6d67bb4-5046-4468-b16f-6d5e5794f58e', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 2, 20000.00);
INSERT INTO `order_items` VALUES ('81a748eb-ff3b-4750-ae34-3c7e04e575bf', '00400b48-bdfc-404f-8c5a-9390c42fad9a', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 4, 40000.00);
INSERT INTO `order_items` VALUES ('8442a20f-a22b-4e33-bc0f-94095468442c', '13771474-6259-48e8-a120-6f8572a53643', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('8c550044-2190-4171-8c08-ee548025c567', '78717b31-baa0-4189-bb16-d04e55329b15', 'TKT005', 'Vé VIP (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('8d83f4ab-012c-46e6-9c71-c9a4d67be9ac', '00400b48-bdfc-404f-8c5a-9390c42fad9a', 'TKT005', 'Vé VIP (Phiên Chiều)', 10000.00, 3, 30000.00);
INSERT INTO `order_items` VALUES ('9143f225-46d4-49a7-823e-894589e7499b', '78717b31-baa0-4189-bb16-d04e55329b15', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('9227c66f-ed0f-4653-85c6-e82d7c250663', '9a935419-a945-48c4-91d1-a0305d4f5a8f', 'TKT015', 'Vé Gala - Bàn VIP', 10000.00, 2, 20000.00);
INSERT INTO `order_items` VALUES ('95600ddb-3c01-4d02-bc9e-aafe17ab918e', '3a8a6cf1-a8a5-4d6f-9df4-f0c0f7e4ddab', 'TKT007', 'Vé Premium (Workshop)', 200000.00, 1, 200000.00);
INSERT INTO `order_items` VALUES ('9e0e3edb-a8fb-4dd3-8588-a710bf8647d8', 'edb2aa98-8062-4c1c-a264-45f31a697646', 'TKT005', 'Vé VIP (Phiên Chiều)', 10000.00, 2, 20000.00);
INSERT INTO `order_items` VALUES ('a6f3f33f-fea9-4457-a117-eb4513dbae6a', '81ab35f7-b54c-41bb-814f-7c7ed3b50a5e', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 4, 40000.00);
INSERT INTO `order_items` VALUES ('b12cc4d5-f7ef-498b-8755-8f6d018ab78b', '4192c477-f938-49c1-a5cd-927f4ad7aeb8', 'TKT005', 'Vé VIP (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('b40e130b-cfa7-48cc-96d7-7513fe53d2c0', 'b6d67bb4-5046-4468-b16f-6d5e5794f58e', 'TKT005', 'Vé VIP (Phiên Chiều)', 10000.00, 3, 30000.00);
INSERT INTO `order_items` VALUES ('b9796323-0db7-4dc6-8cfa-02aac742a14c', '26959b06-f863-41aa-8f2e-50696557e6b5', 'TKT005', 'Vé VIP (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('d62fe40d-5476-4cb5-b726-d1a8efe05c50', '13771474-6259-48e8-a120-6f8572a53643', 'TKT005', 'Vé VIP (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('d78b8d38-c17b-434a-b059-80ab039cbcae', 'ef0e6db0-4f77-47ac-93cd-efb84ee22f2f', 'TKT005', 'Vé VIP (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('d9fff022-52a2-451c-97b0-f18207d25b90', 'c3219b6d-8830-4677-8d83-055fe76143cf', 'TKT005', 'Vé VIP (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('dac02572-3e97-42e4-84e3-c4548d351e04', 'cf1e272a-7972-485f-8264-508a08980f0c', 'TKT005', 'Vé VIP (Phiên Chiều)', 10000.00, 2, 20000.00);
INSERT INTO `order_items` VALUES ('df3b19da-c9c7-4eac-8840-324ba224570a', '03d935c0-774f-4871-8b13-f948645a43dd', 'TKT007', 'Vé Premium (Workshop)', 10000.00, 3, 30000.00);
INSERT INTO `order_items` VALUES ('df87355f-88cc-4923-8a1c-d5c0944fa45e', '65d01039-7529-4e4b-a46d-7991c2fdb75b', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 2, 20000.00);
INSERT INTO `order_items` VALUES ('e5830915-5019-47e8-9ce2-c51037fcbab4', '84e2b3b6-97ca-488b-976c-817e1be982ec', 'TKT005', 'Vé VIP (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('eead938b-e607-4e9d-9492-4fb14e5e0d39', 'c3219b6d-8830-4677-8d83-055fe76143cf', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 1, 10000.00);
INSERT INTO `order_items` VALUES ('ef5b453e-6157-4fd3-bd15-b139af576422', 'c1cb6ed7-d0fb-4e07-84fc-76788a41b454', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 2, 20000.00);
INSERT INTO `order_items` VALUES ('f4220a73-92dc-44ad-8c6a-74ff6ec88b61', '4060eec5-a6f5-487d-95b7-ad8407432af1', 'TKT005', 'Vé VIP (Phiên Chiều)', 10000.00, 2, 20000.00);
INSERT INTO `order_items` VALUES ('f7e1e137-09f3-46da-b139-cfb12c14fb9a', '4060eec5-a6f5-487d-95b7-ad8407432af1', 'TKT004', 'Vé Tiêu Chuẩn (Phiên Chiều)', 10000.00, 2, 20000.00);
INSERT INTO `order_items` VALUES ('fa57f27c-0df6-48d4-b8f7-df0fc6cf358d', 'b250fb26-acc3-45a0-b8b3-35796775a5da', 'TKT007', 'Vé Premium (Workshop)', 10000.00, 3, 30000.00);
INSERT INTO `order_items` VALUES ('ff1acb48-d11f-499c-9491-bdb05d4b8532', 'c1cb6ed7-d0fb-4e07-84fc-76788a41b454', 'TKT005', 'Vé VIP (Phiên Chiều)', 10000.00, 2, 20000.00);

-- ----------------------------
-- Table structure for order_refunds
-- ----------------------------
DROP TABLE IF EXISTS `order_refunds`;
CREATE TABLE `order_refunds`  (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `order_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `refund_number` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `refund_amount` decimal(15, 2) NOT NULL,
  `refund_reason` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `status` enum('PENDING','COMPLETED','REJECTED') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'PENDING',
  `requested_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `processed_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `refund_number`(`refund_number` ASC) USING BTREE,
  UNIQUE INDEX `UK_86lbdd6atkuh8fa7kt2vav1ep`(`refund_number` ASC) USING BTREE,
  INDEX `idx_order_id`(`order_id` ASC) USING BTREE,
  INDEX `idx_refund_number`(`refund_number` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of order_refunds
-- ----------------------------

-- ----------------------------
-- Table structure for orders
-- ----------------------------
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders`  (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `order_number` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `customer_user_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `customer_email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `customer_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `customer_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `event_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `event_title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `event_date` timestamp NOT NULL,
  `session_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `subtotal` decimal(15, 2) NOT NULL,
  `discount_amount` decimal(15, 2) NOT NULL DEFAULT 0.00,
  `total_amount` decimal(15, 2) NOT NULL,
  `currency` varchar(3) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'VND',
  `status` enum('PENDING','COMPLETED','CANCELLED','FAILED','EXPIRED','REFUNDED') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'PENDING',
  `payment_method` enum('VNPAY','MOMO','ZALOPAY','BANK_TRANSFER','SEPAY','QR_CODE') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `expires_at` timestamp(6) NULL DEFAULT NULL,
  `paid_at` timestamp(6) NULL DEFAULT NULL,
  `reservation_group_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `version` int NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `UK_nthkiu7pgmnqnu86i2jyoe2v7`(`order_number` ASC) USING BTREE,
  INDEX `idx_customer_user_id`(`customer_user_id` ASC) USING BTREE,
  INDEX `idx_customer_email`(`customer_email` ASC) USING BTREE,
  INDEX `idx_event_id`(`event_id` ASC) USING BTREE,
  INDEX `idx_session_id`(`session_id` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  INDEX `idx_created_at`(`created_at` ASC) USING BTREE,
  INDEX `idx_order_number`(`order_number` ASC) USING BTREE,
  INDEX `idx_event_date`(`event_date` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of orders
-- ----------------------------
INSERT INTO `orders` VALUES ('00400b48-bdfc-404f-8c5a-9390c42fad9a', 'ORD20251123-1743131AB51944', 'd7939640-7c44-4573-8304-83256725a1d5', 'dhoang1234sp@gmail.com', '0854975357', 'Hoàng Đào Nguyễn', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 70000.00, 0.00, 70000.00, 'VND', 'PENDING', NULL, '2025-11-23 17:58:13.042793', NULL, '37b2b10f-449a-49ba-895b-fee67f69aca4', 0, '2025-11-23 17:43:13', '2025-11-23 17:43:13');
INSERT INTO `orders` VALUES ('03d935c0-774f-4871-8b13-f948645a43dd', 'ORD20251123-172149BE31E710', 'd7939640-7c44-4573-8304-83256725a1d5', 'dhoang1234sp@gmail.com', '0823388468', 'Hoàng Đào Nguyễn', 'EVEN004', 'Zalo Dev Day 2025', '2025-12-10 08:00:00', 'SESS005', 30000.00, 0.00, 30000.00, 'VND', 'COMPLETED', 'QR_CODE', '2025-11-23 17:36:49.729266', '2025-11-24 00:22:08.777334', '9b7f07fa-0fe4-49f9-be18-211af8626ce8', 1, '2025-11-23 17:21:50', '2025-11-23 17:22:09');
INSERT INTO `orders` VALUES ('13771474-6259-48e8-a120-6f8572a53643', 'ORD20251121-224739A577C162', '263fbad7-85fe-44f5-aa86-edc1d40bfa3a', 'water5ngan@gmail.com', '0973136271', 'Huy Lê', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 20000.00, 0.00, 20000.00, 'VND', 'EXPIRED', NULL, '2025-11-21 23:02:39.000000', NULL, 'ba348892-469e-477c-97aa-70ea29e6ed37', 1, '2025-11-21 22:47:40', '2025-11-22 16:07:45');
INSERT INTO `orders` VALUES ('14aa1aa7-7137-4c30-bd26-002907c35dbf', 'ORD20251123-165121DF5B30C1', 'd7939640-7c44-4573-8304-83256725a1d5', 'dhoang1234sp@gmail.com', '0825796387', 'Hoàng Đào Nguyễn', 'EVEN004', 'Zalo Dev Day 2025', '2025-12-10 08:00:00', 'SESS005', 20000.00, 0.00, 20000.00, 'VND', 'COMPLETED', 'QR_CODE', '2025-11-23 17:06:20.891671', '2025-11-23 23:52:17.148776', '87d5c725-a6aa-4a24-8148-19f29fc7c4f6', 1, '2025-11-23 16:51:21', '2025-11-23 16:52:17');
INSERT INTO `orders` VALUES ('26959b06-f863-41aa-8f2e-50696557e6b5', 'ORD20251122-162027EFD5F04D', '263fbad7-85fe-44f5-aa86-edc1d40bfa3a', 'water5ngan@gmail.com', '0973136271', 'Huy Lê', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 20000.00, 0.00, 20000.00, 'VND', 'EXPIRED', NULL, '2025-11-22 16:35:27.000000', NULL, 'cdf14097-794c-444c-bda4-64d996f88b87', 1, '2025-11-22 16:20:28', '2025-11-22 18:03:11');
INSERT INTO `orders` VALUES ('2c7cb214-a945-422e-9857-5ceab32b2e22', 'ORD20251123-1645333D42F8FB', 'd7939640-7c44-4573-8304-83256725a1d5', 'dhoang1234sp@gmail.com', '0854975357', 'Hoàng Đào Nguyễn', 'EVEN004', 'Zalo Dev Day 2025', '2025-12-10 08:00:00', 'SESS005', 30000.00, 0.00, 30000.00, 'VND', 'EXPIRED', NULL, '2025-11-23 17:00:33.034232', NULL, '11488045-e7bd-4af5-8dd7-dd416819df92', 1, '2025-11-23 16:45:33', '2025-11-23 17:00:34');
INSERT INTO `orders` VALUES ('3a8a6cf1-a8a5-4d6f-9df4-f0c0f7e4ddab', 'ORD20251119-154207EE82BAF4', '8921637c-556a-47ef-8f2d-d3c6a5b2e866', 'lequanghuy26012005@gmail.com', '0854975357', 'longsxicam@gmail.com', 'EVEN004', 'Zalo Dev Day 2025', '2025-12-10 08:00:00', 'SESS005', 200000.00, 0.00, 200000.00, 'VND', 'EXPIRED', NULL, '2025-11-19 15:57:06.000000', NULL, '5b184b2d-7656-4b25-b3ce-8c8e878cd8a2', 1, '2025-11-19 15:42:08', '2025-11-20 10:55:15');
INSERT INTO `orders` VALUES ('4060eec5-a6f5-487d-95b7-ad8407432af1', 'ORD20251123-1247098240A68E', '3c999ec5-4e17-48c9-84b5-a6d598d49b27', 'lequanghuy26012005@gmail.com', '0973136271', 'Huy Lê', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 40000.00, 0.00, 40000.00, 'VND', 'EXPIRED', NULL, '2025-11-23 13:02:09.026392', NULL, '46e9a403-ad7f-4089-84b0-ea538bb251c0', 1, '2025-11-23 12:47:10', '2025-11-23 13:02:32');
INSERT INTO `orders` VALUES ('4192c477-f938-49c1-a5cd-927f4ad7aeb8', 'ORD20251123-16274408A12EE3', 'd7939640-7c44-4573-8304-83256725a1d5', 'dhoang1234sp@gmail.com', '0854975357', 'Hoàng Đào Nguyễn', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 20000.00, 0.00, 20000.00, 'VND', 'EXPIRED', NULL, '2025-11-23 16:42:44.444187', NULL, '1eeda328-c863-4906-8c79-337cc8d167fc', 1, '2025-11-23 16:27:45', '2025-11-23 16:43:10');
INSERT INTO `orders` VALUES ('4c0ee937-cc29-40ad-8037-7df86919c558', 'ORD20251123-171636288F9970', 'd7939640-7c44-4573-8304-83256725a1d5', 'dhoang1234sp@gmail.com', '0854975357', 'Hoàng Đào Nguyễn', 'EVEN004', 'Zalo Dev Day 2025', '2025-12-10 08:00:00', 'SESS005', 30000.00, 0.00, 30000.00, 'VND', 'COMPLETED', 'QR_CODE', '2025-11-23 17:31:35.950027', '2025-11-24 00:16:52.977625', '4952c03e-5a67-4c80-9ac0-68c1a285ccb9', 1, '2025-11-23 17:16:36', '2025-11-23 17:16:53');
INSERT INTO `orders` VALUES ('55ceabbe-5d04-4c29-b5ad-2343dbc0723b', 'ORD20251119-17042197919327', '3c999ec5-4e17-48c9-84b5-a6d598d49b27', 'lequanghuy26012005@gmail.com', '0973136271', 'lequanghuy26012005@gmail.com', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 30000.00, 0.00, 30000.00, 'VND', 'EXPIRED', NULL, '2025-11-19 17:19:21.000000', NULL, '28389f20-e5d1-4804-adfd-9af277be19fa', 1, '2025-11-19 17:04:22', '2025-11-20 10:55:15');
INSERT INTO `orders` VALUES ('65d01039-7529-4e4b-a46d-7991c2fdb75b', 'ORD20251123-172826545C61EA', 'd7939640-7c44-4573-8304-83256725a1d5', 'dhoang1234sp@gmail.com', '0854975357', 'Hoàng Đào Nguyễn', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 30000.00, 0.00, 30000.00, 'VND', 'COMPLETED', 'QR_CODE', '2025-11-23 17:43:26.025826', '2025-11-24 00:28:42.272823', '937296ad-d9fa-409c-ac65-04c039afd599', 1, '2025-11-23 17:28:26', '2025-11-23 17:28:43');
INSERT INTO `orders` VALUES ('74a4c74a-9722-4c77-9b65-6e3b8d0c6eb9', 'ORD20251123-1213383AAACC46', '3c999ec5-4e17-48c9-84b5-a6d598d49b27', 'lequanghuy26012005@gmail.com', '0973136271', 'Huy Le', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 40000.00, 0.00, 40000.00, 'VND', 'EXPIRED', NULL, '2025-11-23 12:28:37.567847', NULL, '593c8261-e5d3-40ef-be94-0ad76b0173b2', 1, '2025-11-23 12:13:39', '2025-11-23 12:34:02');
INSERT INTO `orders` VALUES ('78717b31-baa0-4189-bb16-d04e55329b15', 'ORD20251121-2308287DCABA0A', '263fbad7-85fe-44f5-aa86-edc1d40bfa3a', 'water5ngan@gmail.com', '0973136271', 'Huy Lê', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 20000.00, 0.00, 20000.00, 'VND', 'EXPIRED', NULL, '2025-11-21 23:23:28.000000', NULL, '086172c2-719c-4520-8a75-04aab2e8386f', 1, '2025-11-21 23:08:29', '2025-11-22 16:07:45');
INSERT INTO `orders` VALUES ('7f7d7970-e977-47c1-b3d9-3f28212b0e33', 'ORD20251122-22164152E2BFB4', '263fbad7-85fe-44f5-aa86-edc1d40bfa3a', 'water5ngan@gmail.com', '0973136271', 'Huy Lê', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 10000.00, 0.00, 10000.00, 'VND', 'EXPIRED', NULL, '2025-11-22 22:31:39.000000', NULL, 'fe836f90-59f5-488d-a408-648d2f342b36', 1, '2025-11-22 22:16:41', '2025-11-22 22:31:56');
INSERT INTO `orders` VALUES ('81ab35f7-b54c-41bb-814f-7c7ed3b50a5e', 'ORD20251123-1743195C250B01', 'd7939640-7c44-4573-8304-83256725a1d5', 'dhoang1234sp@gmail.com', '0825796387', 'Hoàng Đào Nguyễn', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 70000.00, 0.00, 70000.00, 'VND', 'COMPLETED', 'QR_CODE', '2025-11-23 17:58:19.666592', '2025-11-24 00:43:39.122147', 'd98b931d-acb4-41d7-979b-e02581ab6128', 1, '2025-11-23 17:43:20', '2025-11-23 17:43:40');
INSERT INTO `orders` VALUES ('84e2b3b6-97ca-488b-976c-817e1be982ec', 'ORD20251122-170324F2150C1A', '263fbad7-85fe-44f5-aa86-edc1d40bfa3a', 'water5ngan@gmail.com', '0973136271', 'Huy Lê', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 20000.00, 0.00, 20000.00, 'VND', 'EXPIRED', NULL, '2025-11-22 17:05:22.000000', NULL, 'e51a0e85-d28c-440a-a2a4-a25345ec4d2a', 1, '2025-11-22 17:03:25', '2025-11-22 18:03:15');
INSERT INTO `orders` VALUES ('8da42d70-7d20-40ab-9a3a-b2b97c3c1f15', 'ORD20251123-17252040CC8FB1', 'd7939640-7c44-4573-8304-83256725a1d5', 'dhoang1234sp@gmail.com', '0854975357', 'Hoàng Đào Nguyễn', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 20000.00, 0.00, 20000.00, 'VND', 'COMPLETED', 'QR_CODE', '2025-11-23 17:40:20.408318', '2025-11-24 00:25:40.145941', '47bad899-debb-46df-9860-68eb2fc9823e', 1, '2025-11-23 17:25:21', '2025-11-23 17:25:40');
INSERT INTO `orders` VALUES ('8f18dfe1-3438-4177-a9f9-7ad7bc2a3d52', 'ORD20251122-23140163E7C0C7', '263fbad7-85fe-44f5-aa86-edc1d40bfa3a', 'water5ngan@gmail.com', '0973136271', 'Huy Lê', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 10000.00, 0.00, 10000.00, 'VND', 'EXPIRED', NULL, '2025-11-22 23:29:01.000000', NULL, '11e9687d-5993-46c0-aea7-a90e62e18b8d', 1, '2025-11-22 23:14:02', '2025-11-22 23:29:32');
INSERT INTO `orders` VALUES ('9a935419-a945-48c4-91d1-a0305d4f5a8f', 'ORD20251121-135933A843323D', '3c999ec5-4e17-48c9-84b5-a6d598d49b27', 'lequanghuy26012005@gmail.com', '0973136271', 'Huy Le', 'EVEN012', 'Gala Gây quỹ \"Trao nụ cười\"', '2025-12-20 18:00:00', 'SESS014', 20000.00, 0.00, 20000.00, 'VND', 'EXPIRED', NULL, '2025-11-21 14:14:32.000000', NULL, 'c095e67c-0485-4167-97eb-640a1594ba56', 1, '2025-11-21 13:59:33', '2025-11-21 21:43:35');
INSERT INTO `orders` VALUES ('b250fb26-acc3-45a0-b8b3-35796775a5da', 'ORD20251123-171242B2F1F77C', 'd7939640-7c44-4573-8304-83256725a1d5', 'dhoang1234sp@gmail.com', '0854975357', 'Hoàng Đào Nguyễn', 'EVEN004', 'Zalo Dev Day 2025', '2025-12-10 08:00:00', 'SESS005', 30000.00, 0.00, 30000.00, 'VND', 'COMPLETED', 'QR_CODE', '2025-11-23 17:27:42.620348', '2025-11-24 00:13:02.940381', 'c162cb39-fbde-4e39-bf87-3575d03cc035', 1, '2025-11-23 17:12:43', '2025-11-23 17:13:03');
INSERT INTO `orders` VALUES ('b6d67bb4-5046-4468-b16f-6d5e5794f58e', 'ORD20251123-1734463BDB1EFE', 'd7939640-7c44-4573-8304-83256725a1d5', 'dhoang1234sp@gmail.com', '0823388468', 'Hoàng Đào Nguyễn', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 50000.00, 0.00, 50000.00, 'VND', 'COMPLETED', 'QR_CODE', '2025-11-23 17:49:46.452356', '2025-11-24 00:35:01.406093', '099f8f32-64c9-4d37-9397-26c85b9a31b3', 1, '2025-11-23 17:34:47', '2025-11-23 17:35:02');
INSERT INTO `orders` VALUES ('c1cb6ed7-d0fb-4e07-84fc-76788a41b454', 'ORD20251123-1134465BC97B9F', '3c999ec5-4e17-48c9-84b5-a6d598d49b27', 'lequanghuy26012005@gmail.com', '0973136271', 'Huy Le', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 40000.00, 0.00, 40000.00, 'VND', 'EXPIRED', NULL, '2025-11-23 11:49:46.000000', NULL, 'a448446d-2350-411a-a111-55e52fdef427', 1, '2025-11-23 11:34:47', '2025-11-23 11:50:21');
INSERT INTO `orders` VALUES ('c3219b6d-8830-4677-8d83-055fe76143cf', 'ORD20251122-17263502070A69', '263fbad7-85fe-44f5-aa86-edc1d40bfa3a', 'water5ngan@gmail.com', '0973136271', 'Huy Lê', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 20000.00, 0.00, 20000.00, 'VND', 'EXPIRED', NULL, '2025-11-22 17:29:35.000000', NULL, '46996f88-81d8-4619-b283-b82d00aa693b', 1, '2025-11-22 17:26:36', '2025-11-22 18:03:19');
INSERT INTO `orders` VALUES ('cf1e272a-7972-485f-8264-508a08980f0c', 'ORD20251123-10335771E3186B', '3c999ec5-4e17-48c9-84b5-a6d598d49b27', 'lequanghuy26012005@gmail.com', '0973136271', 'Huy Le', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 40000.00, 0.00, 40000.00, 'VND', 'EXPIRED', NULL, '2025-11-23 10:48:56.000000', NULL, 'd1b8a3ee-2c86-4980-88bf-0861094c0397', 1, '2025-11-23 10:33:58', '2025-11-23 10:49:43');
INSERT INTO `orders` VALUES ('d0ee9c64-8cc0-4240-8390-dde957af7fb1', 'ORD20251122-161828ECD7D5C6', '263fbad7-85fe-44f5-aa86-edc1d40bfa3a', 'water5ngan@gmail.com', '0973136271', 'Huy Lê', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 20000.00, 0.00, 20000.00, 'VND', 'EXPIRED', NULL, '2025-11-22 16:30:26.000000', NULL, '4e9bd0f4-0bc7-42bc-9902-61efecba660b', 1, '2025-11-22 16:18:30', '2025-11-22 18:03:23');
INSERT INTO `orders` VALUES ('edb2aa98-8062-4c1c-a264-45f31a697646', 'ORD20251123-11064609B995B7', '3c999ec5-4e17-48c9-84b5-a6d598d49b27', 'lequanghuy26012005@gmail.com', '0973136271', 'Huy Le', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 40000.00, 0.00, 40000.00, 'VND', 'EXPIRED', NULL, '2025-11-23 11:21:45.000000', NULL, 'd53b622a-c312-40a1-a9e3-5f1376387583', 1, '2025-11-23 11:06:46', '2025-11-23 11:22:43');
INSERT INTO `orders` VALUES ('ef0e6db0-4f77-47ac-93cd-efb84ee22f2f', 'ORD20251123-13231564FB3CD7', '3c999ec5-4e17-48c9-84b5-a6d598d49b27', 'lequanghuy26012005@gmail.com', '0973136271', 'Huy Le', 'EVEN003', 'Tech Summit 2025', '2025-12-15 14:00:00', 'SESS004', 30000.00, 0.00, 30000.00, 'VND', 'EXPIRED', NULL, '2025-11-23 13:38:15.470996', NULL, 'a1b98d8d-3ebb-47d2-afc9-377a17399a48', 1, '2025-11-23 13:23:16', '2025-11-23 13:38:30');
INSERT INTO `orders` VALUES ('f9ceeb32-ed2e-43f4-933f-5972643d6c4b', 'ORD20251123-164748D0A1684A', 'd7939640-7c44-4573-8304-83256725a1d5', 'dhoang1234sp@gmail.com', '0854975357', 'Hoàng Đào Nguyễn', 'EVEN004', 'Zalo Dev Day 2025', '2025-12-10 08:00:00', 'SESS005', 20000.00, 0.00, 20000.00, 'VND', 'EXPIRED', NULL, '2025-11-23 17:02:48.859429', NULL, '03178421-eb2f-489c-8b69-3ae3ff2ae530', 1, '2025-11-23 16:47:49', '2025-11-23 17:03:33');
INSERT INTO `orders` VALUES ('fd13264e-906e-435d-96f3-3cf4c181d5b8', 'ORD20251123-1706399B7E6DBB', 'd7939640-7c44-4573-8304-83256725a1d5', 'dhoang1234sp@gmail.com', '0823388468', 'Hoàng Đào Nguyễn', 'EVEN004', 'Zalo Dev Day 2025', '2025-12-10 08:00:00', 'SESS005', 30000.00, 0.00, 30000.00, 'VND', 'COMPLETED', 'QR_CODE', '2025-11-23 17:21:39.300660', '2025-11-24 00:07:01.858396', '96c8c438-1a68-4589-b56a-be92afac7f12', 1, '2025-11-23 17:06:39', '2025-11-23 17:07:02');

SET FOREIGN_KEY_CHECKS = 1;
