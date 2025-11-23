/*
 Navicat Premium Dump SQL

 Source Server         : DockerDB
 Source Server Type    : MySQL
 Source Server Version : 80044 (8.0.44)
 Source Host           : localhost:3307
 Source Schema         : event_service

 Target Server Type    : MySQL
 Target Server Version : 80044 (8.0.44)
 File Encoding         : 65001

 Date: 23/11/2025 17:55:09
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for categories
-- ----------------------------
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories`  (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `is_active` bit(1) NULL DEFAULT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `updated_at` datetime(6) NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of categories
-- ----------------------------
INSERT INTO `categories` VALUES ('CATE001', '2025-11-10 09:00:19.092688', b'1', 'Âm nhạc', NULL);
INSERT INTO `categories` VALUES ('CATE002', '2025-11-10 09:00:23.700499', b'1', 'Thể thao', NULL);
INSERT INTO `categories` VALUES ('CATE003', '2025-11-10 09:00:32.137400', b'1', 'Sân khấu', NULL);
INSERT INTO `categories` VALUES ('CATE004', '2025-11-17 10:00:00.000000', b'1', 'Hội thảo', NULL);
INSERT INTO `categories` VALUES ('CATE005', '2025-11-17 10:01:00.000000', b'1', 'Workshop', NULL);
INSERT INTO `categories` VALUES ('CATE006', '2025-11-17 10:02:00.000000', b'1', 'Triển lãm', NULL);
INSERT INTO `categories` VALUES ('CATE007', '2025-11-17 10:03:00.000000', b'1', 'Ẩm thực', NULL);
INSERT INTO `categories` VALUES ('CATE008', '2025-11-17 10:04:00.000000', b'1', 'Du lịch', NULL);
INSERT INTO `categories` VALUES ('CATE009', '2025-11-17 10:05:00.000000', b'1', 'Phim ảnh', NULL);
INSERT INTO `categories` VALUES ('CATE010', '2025-11-17 10:06:00.000000', b'1', 'Công nghệ', NULL);
INSERT INTO `categories` VALUES ('CATE011', '2025-11-17 10:07:00.000000', b'1', 'Giáo dục', NULL);
INSERT INTO `categories` VALUES ('CATE012', '2025-11-17 10:08:00.000000', b'1', 'Từ thiện', NULL);
INSERT INTO `categories` VALUES ('CATE013', '2025-11-17 10:09:00.000000', b'1', 'Lễ hội', NULL);

-- ----------------------------
-- Table structure for event_images
-- ----------------------------
DROP TABLE IF EXISTS `event_images`;
CREATE TABLE `event_images`  (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `event_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `image_url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `uploaded_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_event_id`(`event_id` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of event_images
-- ----------------------------
INSERT INTO `event_images` VALUES ('IMG001', 'EVEN001', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526879/gala_stage_g3qruu.jpg', '2025-11-12 20:27:52.942386');
INSERT INTO `event_images` VALUES ('IMG002', 'EVEN001', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526884/food_fest_banner_jtkaxv.jpg', '2025-11-12 20:27:52.950470');
INSERT INTO `event_images` VALUES ('IMG003', 'EVEN001', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526886/new_district_2_zslouv.jpg', '2025-11-12 20:27:52.957002');
INSERT INTO `event_images` VALUES ('IMG004', 'EVEN001', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526885/mat_biec_poster_cdnbte.jpg', '2025-11-12 20:27:52.964860');
INSERT INTO `event_images` VALUES ('IMG005', 'EVEN002', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526885/mat_biec_poster_cdnbte.jpg', '2025-11-14 23:06:22.357418');
INSERT INTO `event_images` VALUES ('IMG006', 'EVEN002', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526885/mat_biec_poster_cdnbte.jpg', '2025-11-14 23:06:22.363335');
INSERT INTO `event_images` VALUES ('IMG007', 'EVEN002', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526891/tech_summit_1_nponul.jpg', '2025-11-14 23:06:22.368044');
INSERT INTO `event_images` VALUES ('IMG008', 'EVEN002', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526891/tech_summit_1_nponul.jpg', '2025-11-14 23:06:22.374037');
INSERT INTO `event_images` VALUES ('IMG009', 'EVEN002', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526886/run_for_smiles_ht8vsn.jpg', '2025-11-14 23:06:22.379764');
INSERT INTO `event_images` VALUES ('IMG010', 'EVEN002', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526886/run_for_smiles_ht8vsn.jpg', '2025-11-14 23:06:22.386822');
INSERT INTO `event_images` VALUES ('IMG011', 'EVEN002', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526886/run_for_smiles_ht8vsn.jpg', '2025-11-14 23:06:22.396200');
INSERT INTO `event_images` VALUES ('IMG012', 'EVEN002', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526887/run_medal_zgkqlo.png', '2025-11-14 23:06:22.402805');
INSERT INTO `event_images` VALUES ('IMG013', 'EVEN002', '/uploads/events/2025/11/102e5a4a224147589e3a40957432fc81.jpg', '2025-11-14 23:06:22.410059');
INSERT INTO `event_images` VALUES ('IMG014', 'EVEN002', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526887/run_medal_zgkqlo.png', '2025-11-14 23:06:22.417572');
INSERT INTO `event_images` VALUES ('IMG015', 'EVEN002', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526886/run_finish_line_enqlzr.jpg', '2025-11-14 23:06:22.423331');
INSERT INTO `event_images` VALUES ('IMG016', 'EVEN002', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526886/run_finish_line_enqlzr.jpg', '2025-11-14 23:06:22.429084');
INSERT INTO `event_images` VALUES ('IMG017', 'EVEN002', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526886/run_finish_line_enqlzr.jpg', '2025-11-14 23:06:22.434611');
INSERT INTO `event_images` VALUES ('IMG018', 'EVEN002', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526891/tech_summit_2_ucajzf.jpg', '2025-11-14 23:06:22.440854');
INSERT INTO `event_images` VALUES ('IMG019', 'EVEN002', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526891/tech_summit_2_ucajzf.jpg', '2025-11-14 23:06:22.447662');
INSERT INTO `event_images` VALUES ('IMG020', 'EVEN003', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526891/tech_summit_2_ucajzf.jpg', '2025-11-17 11:01:00.000000');
INSERT INTO `event_images` VALUES ('IMG021', 'EVEN003', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526891/tech_summit_2_ucajzf.jpg', '2025-11-17 11:01:05.000000');
INSERT INTO `event_images` VALUES ('IMG022', 'EVEN004', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526896/zalo_dev_day_2_bkqzok.jpg', '2025-11-17 11:11:00.000000');
INSERT INTO `event_images` VALUES ('IMG023', 'EVEN004', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526896/zalo_dev_day_2_bkqzok.jpg', '2025-11-17 11:11:05.000000');
INSERT INTO `event_images` VALUES ('IMG024', 'EVEN005', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526896/zalo_dev_day_2_bkqzok.jpg', '2025-11-17 11:21:00.000000');
INSERT INTO `event_images` VALUES ('IMG025', 'EVEN006', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526892/workshop_marketing_repy57.jpg', '2025-11-17 11:31:00.000000');
INSERT INTO `event_images` VALUES ('IMG026', 'EVEN007', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526892/workshop_marketing_repy57.jpg', '2025-11-17 11:41:00.000000');
INSERT INTO `event_images` VALUES ('IMG027', 'EVEN008', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526895/zalo_dev_day_hbogof.jpg', '2025-11-17 11:51:00.000000');
INSERT INTO `event_images` VALUES ('IMG028', 'EVEN008', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526895/zalo_dev_day_hbogof.jpg', '2025-11-17 11:51:05.000000');
INSERT INTO `event_images` VALUES ('IMG029', 'EVEN009', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526880/mat_biec_cast_zroykr.jpg', '2025-11-17 12:01:00.000000');
INSERT INTO `event_images` VALUES ('IMG030', 'EVEN010', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526880/mat_biec_cast_zroykr.jpg', '2025-11-17 12:11:00.000000');
INSERT INTO `event_images` VALUES ('IMG031', 'EVEN010', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526885/rmit_workshop_tr8gqq.jpg', '2025-11-17 12:11:05.000000');
INSERT INTO `event_images` VALUES ('IMG032', 'EVEN011', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526885/rmit_workshop_tr8gqq.jpg', '2025-11-17 12:21:00.000000');
INSERT INTO `event_images` VALUES ('IMG033', 'EVEN011', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526796/anh-trai-say-hi-10-173360165011866359256-1734400331032-1734400331240728523366-1620_lzcen4.jpg', '2025-11-17 12:21:05.000000');
INSERT INTO `event_images` VALUES ('IMG034', 'EVEN012', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526797/anh-trai-1-1565_ngdilu.jpg', '2025-11-17 12:31:00.000000');
INSERT INTO `event_images` VALUES ('IMG035', 'EVEN003', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763564861/ticketify/events/qhdrybvpvysim2ch054w.jpg', '2025-11-19 22:08:31.943919');
INSERT INTO `event_images` VALUES ('IMG036', 'EVEN013', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763567620/ticketify/events/x9grmatfr4n552eoet9z.jpg', '2025-11-19 22:54:30.177941');
INSERT INTO `event_images` VALUES ('IMG037', 'EVEN013', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763567623/ticketify/events/whk8ottz4gwfn9a7tmnx.jpg', '2025-11-19 22:54:33.331420');
INSERT INTO `event_images` VALUES ('IMG038', 'EVEN013', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763567626/ticketify/events/tyavsvxyj3k6plpqu53z.jpg', '2025-11-19 22:54:36.705088');
INSERT INTO `event_images` VALUES ('IMG039', 'EVEN013', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763567630/ticketify/events/dtfqochlsyw26rzwah0u.jpg', '2025-11-19 22:54:39.896807');

-- ----------------------------
-- Table structure for event_sessions
-- ----------------------------
DROP TABLE IF EXISTS `event_sessions`;
CREATE TABLE `event_sessions`  (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `end_datetime` datetime(6) NOT NULL,
  `event_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `event_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `sale_end_datetime` datetime(6) NOT NULL,
  `sale_start_datetime` datetime(6) NOT NULL,
  `session_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `start_datetime` datetime(6) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_event_id`(`event_id` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of event_sessions
-- ----------------------------
INSERT INTO `event_sessions` VALUES ('SESS001', '2025-11-12 20:32:41.913217', '2025-11-14 20:34:00.000000', 'EVEN001', 'Anh trai say Hi', '2025-11-13 12:28:00.000000', '2025-11-12 21:28:00.000000', 'Phiên 1', '2025-11-13 22:28:00.000000', '2025-11-12 20:32:41.913000');
INSERT INTO `event_sessions` VALUES ('SESS002', '2025-11-14 23:06:56.906000', '2025-11-18 23:12:00.000000', 'EVEN002', 'Anh trai say bar', '2025-11-15 23:12:00.000000', '2025-11-15 23:06:00.000000', 'Phiên 1', '2025-11-18 23:06:00.000000', '2025-11-14 23:06:56.906894');
INSERT INTO `event_sessions` VALUES ('SESS003', '2025-11-12 20:32:41.913217', '2025-11-15 20:34:00.000000', 'EVEN001', 'Anh trai say Hi', '2025-11-13 12:28:00.000000', '2025-11-12 21:28:00.000000', 'Phiên 2', '2025-11-17 11:17:01.000000', '2025-11-17 11:17:18.000000');
INSERT INTO `event_sessions` VALUES ('SESS004', '2025-11-17 11:05:20.000000', '2025-12-15 17:00:00.000000', 'EVEN003', 'Tech Summit 2025', '2025-12-14 23:59:00.000000', '2025-11-17 12:00:00.000000', 'Ngày 1 - Phiên chiều (Blockchain)', '2025-12-15 14:00:00.000000', '2025-11-17 11:05:20.000000');
INSERT INTO `event_sessions` VALUES ('SESS005', '2025-11-17 11:15:10.000000', '2025-12-10 18:00:00.000000', 'EVEN004', 'Zalo Dev Day 2025', '2025-12-09 23:59:00.000000', '2025-11-18 09:00:00.000000', 'Toàn ngày', '2025-12-10 08:00:00.000000', '2025-11-17 11:15:10.000000');
INSERT INTO `event_sessions` VALUES ('SESS006', '2025-11-17 11:20:10.000000', '2025-12-22 22:00:00.000000', 'EVEN005', 'Lễ hội Ẩm thực 3 miền', '2025-12-20 23:59:00.000000', '2025-11-20 09:00:00.000000', 'Vé vào cổng (3 ngày)', '2025-12-20 09:00:00.000000', '2025-11-17 11:20:10.000000');
INSERT INTO `event_sessions` VALUES ('SESS007', '2025-11-17 11:30:10.000000', '2025-12-15 18:00:00.000000', 'EVEN006', 'Triển lãm \"Giao thoa\"', '2025-12-14 23:59:00.000000', '2025-11-20 09:00:00.000000', 'Vé tham quan (mở cửa tự do)', '2025-12-01 09:00:00.000000', '2025-11-17 11:30:10.000000');
INSERT INTO `event_sessions` VALUES ('SESS008', '2025-11-18 09:00:10.000000', '2025-11-25 12:00:00.000000', 'EVEN007', 'Workshop Digital Marketing 101', '2025-11-24 23:59:00.000000', '2025-11-18 10:00:00.000000', 'Phiên Sáng', '2025-11-25 09:00:00.000000', '2025-11-18 09:00:10.000000');
INSERT INTO `event_sessions` VALUES ('SESS009', '2025-10-01 10:00:10.000000', '2025-11-05 10:00:00.000000', 'EVEN008', 'Giải chạy \"Run for Smiles 2025\"', '2025-11-04 23:59:00.000000', '2025-10-02 09:00:00.000000', 'Cự ly 5K', '2025-11-05 07:00:00.000000', '2025-10-01 10:00:10.000000');
INSERT INTO `event_sessions` VALUES ('SESS010', '2025-10-01 10:00:20.000000', '2025-11-05 10:00:00.000000', 'EVEN008', 'Giải chạy \"Run for Smiles 2025\"', '2025-11-04 23:59:00.000000', '2025-10-02 09:00:00.000000', 'Cự ly 10K', '2025-11-05 06:30:00.000000', '2025-10-01 10:00:20.000000');
INSERT INTO `event_sessions` VALUES ('SESS011', '2025-11-17 13:00:10.000000', '2025-12-01 21:00:00.000000', 'EVEN010', 'Họp báo ra mắt Phim \"Mắt Biếc 2\"', '2025-11-30 23:59:00.000000', '2025-11-17 14:00:00.000000', 'Vé mời họp báo', '2025-12-01 19:00:00.000000', '2025-11-17 13:00:10.000000');
INSERT INTO `event_sessions` VALUES ('SESS012', '2025-11-17 14:00:10.000000', '2025-12-06 21:00:00.000000', 'EVEN011', 'The New District - Winter Market', '2025-12-06 18:00:00.000000', '2025-11-18 10:00:00.000000', 'Ngày 1 (Thứ 7)', '2025-12-06 10:00:00.000000', '2025-11-17 14:00:10.000000');
INSERT INTO `event_sessions` VALUES ('SESS013', '2025-11-17 14:00:20.000000', '2025-12-07 21:00:00.000000', 'EVEN011', 'The New District - Winter Market', '2025-12-07 18:00:00.000000', '2025-11-18 10:00:00.000000', 'Ngày 2 (Chủ Nhật)', '2025-12-07 10:00:00.000000', '2025-11-17 14:00:20.000000');
INSERT INTO `event_sessions` VALUES ('SESS014', '2025-11-18 10:00:10.000000', '2025-12-20 22:00:00.000000', 'EVEN012', 'Gala Gây quỹ \"Trao nụ cười\"', '2025-12-19 23:59:00.000000', '2025-11-19 09:00:00.000000', 'Vé tham dự Gala (Bàn VIP)', '2025-12-20 18:00:00.000000', '2025-11-18 10:00:10.000000');
INSERT INTO `event_sessions` VALUES ('SESS015', '2025-11-18 10:00:20.000000', '2025-12-20 22:00:00.000000', 'EVEN012', 'Gala Gây quỹ \"Trao nụ cười\"', '2025-12-19 23:59:00.000000', '2025-11-19 09:00:00.000000', 'Vé tham dự Gala (Bàn Thường)', '2025-12-20 18:00:00.000000', '2025-11-18 10:00:20.000000');
INSERT INTO `event_sessions` VALUES ('SESS016', '2025-11-19 22:57:51.070253', '2025-11-27 12:00:00.000000', 'EVEN013', 'Sự kiện cho người cô đơn', '2025-11-21 15:02:00.000000', '2025-11-20 13:57:00.000000', 'Phiên 1', '2025-11-25 12:59:00.000000', '2025-11-19 22:57:51.070253');

-- ----------------------------
-- Table structure for event_view_logs
-- ----------------------------
DROP TABLE IF EXISTS `event_view_logs`;
CREATE TABLE `event_view_logs`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `event_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `viewed_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_event_id`(`event_id` ASC) USING BTREE,
  INDEX `idx_viewed_at`(`viewed_at` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 802 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of event_view_logs
-- ----------------------------
INSERT INTO `event_view_logs` VALUES (1, 'EVEN001', '2025-11-13 22:14:56.310040');
INSERT INTO `event_view_logs` VALUES (2, 'EVEN001', '2025-11-13 22:14:56.340880');
INSERT INTO `event_view_logs` VALUES (3, 'EVEN001', '2025-11-13 22:14:59.683207');
INSERT INTO `event_view_logs` VALUES (4, 'EVEN002', '2025-11-14 23:06:13.883466');
INSERT INTO `event_view_logs` VALUES (5, 'EVEN002', '2025-11-14 23:06:13.920825');
INSERT INTO `event_view_logs` VALUES (6, 'EVEN002', '2025-11-14 23:06:22.542642');
INSERT INTO `event_view_logs` VALUES (7, 'EVEN002', '2025-11-14 23:06:56.982565');
INSERT INTO `event_view_logs` VALUES (8, 'EVEN002', '2025-11-14 23:07:18.472828');
INSERT INTO `event_view_logs` VALUES (9, 'EVEN002', '2025-11-14 23:07:23.106894');
INSERT INTO `event_view_logs` VALUES (10, 'EVEN001', '2025-11-14 23:31:24.488240');
INSERT INTO `event_view_logs` VALUES (11, 'EVEN001', '2025-11-14 23:31:51.372292');
INSERT INTO `event_view_logs` VALUES (12, 'EVEN001', '2025-11-14 23:31:51.392670');
INSERT INTO `event_view_logs` VALUES (13, 'EVEN001', '2025-11-14 23:31:58.358632');
INSERT INTO `event_view_logs` VALUES (14, 'EVEN001', '2025-11-14 23:31:58.376156');
INSERT INTO `event_view_logs` VALUES (15, 'EVEN001', '2025-11-14 23:32:01.243094');
INSERT INTO `event_view_logs` VALUES (16, 'EVEN001', '2025-11-14 23:32:01.265380');
INSERT INTO `event_view_logs` VALUES (17, 'EVEN001', '2025-11-14 23:32:09.610059');
INSERT INTO `event_view_logs` VALUES (18, 'EVEN001', '2025-11-14 23:32:09.630992');
INSERT INTO `event_view_logs` VALUES (19, 'EVEN001', '2025-11-14 23:32:53.378191');
INSERT INTO `event_view_logs` VALUES (20, 'EVEN001', '2025-11-14 23:32:53.397081');
INSERT INTO `event_view_logs` VALUES (21, 'EVEN001', '2025-11-14 23:32:54.379013');
INSERT INTO `event_view_logs` VALUES (22, 'EVEN001', '2025-11-14 23:32:54.405686');
INSERT INTO `event_view_logs` VALUES (23, 'EVEN001', '2025-11-14 23:32:55.372219');
INSERT INTO `event_view_logs` VALUES (24, 'EVEN001', '2025-11-14 23:32:55.392336');
INSERT INTO `event_view_logs` VALUES (25, 'EVEN001', '2025-11-14 23:33:35.363431');
INSERT INTO `event_view_logs` VALUES (26, 'EVEN001', '2025-11-14 23:33:56.372157');
INSERT INTO `event_view_logs` VALUES (27, 'EVEN001', '2025-11-14 23:36:36.220374');
INSERT INTO `event_view_logs` VALUES (28, 'EVEN001', '2025-11-14 23:36:36.237837');
INSERT INTO `event_view_logs` VALUES (29, 'EVEN001', '2025-11-14 23:37:39.374298');
INSERT INTO `event_view_logs` VALUES (30, 'EVEN001', '2025-11-14 23:38:02.367092');
INSERT INTO `event_view_logs` VALUES (31, 'EVEN001', '2025-11-14 23:38:22.363229');
INSERT INTO `event_view_logs` VALUES (32, 'EVEN001', '2025-11-14 23:38:35.363812');
INSERT INTO `event_view_logs` VALUES (33, 'EVEN001', '2025-11-14 23:38:38.365683');
INSERT INTO `event_view_logs` VALUES (34, 'EVEN001', '2025-11-14 23:38:51.368740');
INSERT INTO `event_view_logs` VALUES (35, 'EVEN001', '2025-11-14 23:39:32.783095');
INSERT INTO `event_view_logs` VALUES (36, 'EVEN001', '2025-11-14 23:39:32.800646');
INSERT INTO `event_view_logs` VALUES (37, 'EVEN001', '2025-11-14 23:40:18.366947');
INSERT INTO `event_view_logs` VALUES (38, 'EVEN001', '2025-11-14 23:41:31.389813');
INSERT INTO `event_view_logs` VALUES (39, 'EVEN001', '2025-11-14 23:42:53.026513');
INSERT INTO `event_view_logs` VALUES (40, 'EVEN001', '2025-11-14 23:42:53.041862');
INSERT INTO `event_view_logs` VALUES (41, 'EVEN001', '2025-11-15 17:11:07.949109');
INSERT INTO `event_view_logs` VALUES (42, 'EVEN001', '2025-11-15 17:11:07.995880');
INSERT INTO `event_view_logs` VALUES (43, 'EVEN001', '2025-11-15 17:16:04.505945');
INSERT INTO `event_view_logs` VALUES (44, 'EVEN001', '2025-11-15 17:16:04.530941');
INSERT INTO `event_view_logs` VALUES (45, 'EVEN001', '2025-11-15 17:18:32.497700');
INSERT INTO `event_view_logs` VALUES (46, 'EVEN001', '2025-11-15 17:18:32.519735');
INSERT INTO `event_view_logs` VALUES (47, 'EVEN001', '2025-11-15 17:22:36.828586');
INSERT INTO `event_view_logs` VALUES (48, 'EVEN001', '2025-11-15 17:22:36.849087');
INSERT INTO `event_view_logs` VALUES (49, 'EVEN001', '2025-11-15 17:33:53.326400');
INSERT INTO `event_view_logs` VALUES (50, 'EVEN001', '2025-11-15 17:33:53.348950');
INSERT INTO `event_view_logs` VALUES (51, 'EVEN001', '2025-11-15 17:35:59.654894');
INSERT INTO `event_view_logs` VALUES (52, 'EVEN001', '2025-11-15 17:35:59.686480');
INSERT INTO `event_view_logs` VALUES (53, 'EVEN001', '2025-11-15 17:36:42.145705');
INSERT INTO `event_view_logs` VALUES (54, 'EVEN001', '2025-11-15 17:36:42.314917');
INSERT INTO `event_view_logs` VALUES (55, 'EVEN001', '2025-11-15 17:37:02.915979');
INSERT INTO `event_view_logs` VALUES (56, 'EVEN001', '2025-11-15 17:37:03.124846');
INSERT INTO `event_view_logs` VALUES (57, 'EVEN001', '2025-11-15 17:37:32.202492');
INSERT INTO `event_view_logs` VALUES (58, 'EVEN001', '2025-11-15 17:37:32.255528');
INSERT INTO `event_view_logs` VALUES (59, 'EVEN001', '2025-11-15 21:50:03.241420');
INSERT INTO `event_view_logs` VALUES (60, 'EVEN001', '2025-11-15 21:50:03.293876');
INSERT INTO `event_view_logs` VALUES (61, 'EVEN001', '2025-11-15 22:23:07.014316');
INSERT INTO `event_view_logs` VALUES (62, 'EVEN001', '2025-11-15 22:23:07.033041');
INSERT INTO `event_view_logs` VALUES (63, 'EVEN001', '2025-11-15 22:23:55.255130');
INSERT INTO `event_view_logs` VALUES (64, 'EVEN001', '2025-11-15 22:23:55.271674');
INSERT INTO `event_view_logs` VALUES (65, 'EVEN001', '2025-11-15 22:39:38.059137');
INSERT INTO `event_view_logs` VALUES (66, 'EVEN001', '2025-11-15 22:39:38.074812');
INSERT INTO `event_view_logs` VALUES (67, 'EVEN001', '2025-11-15 22:42:22.357557');
INSERT INTO `event_view_logs` VALUES (68, 'EVEN001', '2025-11-15 22:42:22.383304');
INSERT INTO `event_view_logs` VALUES (69, 'EVEN001', '2025-11-15 22:42:25.320684');
INSERT INTO `event_view_logs` VALUES (70, 'EVEN001', '2025-11-15 22:42:25.335303');
INSERT INTO `event_view_logs` VALUES (71, 'EVEN001', '2025-11-15 22:42:36.324233');
INSERT INTO `event_view_logs` VALUES (72, 'EVEN001', '2025-11-15 22:42:36.338533');
INSERT INTO `event_view_logs` VALUES (73, 'EVEN001', '2025-11-15 22:48:33.341164');
INSERT INTO `event_view_logs` VALUES (74, 'EVEN001', '2025-11-15 22:48:33.362735');
INSERT INTO `event_view_logs` VALUES (75, 'EVEN001', '2025-11-15 22:48:40.324747');
INSERT INTO `event_view_logs` VALUES (76, 'EVEN001', '2025-11-15 22:48:40.341863');
INSERT INTO `event_view_logs` VALUES (77, 'EVEN001', '2025-11-15 22:48:49.332996');
INSERT INTO `event_view_logs` VALUES (78, 'EVEN001', '2025-11-15 22:48:49.349054');
INSERT INTO `event_view_logs` VALUES (79, 'EVEN001', '2025-11-15 22:48:49.366185');
INSERT INTO `event_view_logs` VALUES (80, 'EVEN001', '2025-11-15 22:48:49.381319');
INSERT INTO `event_view_logs` VALUES (81, 'EVEN001', '2025-11-15 22:48:49.418507');
INSERT INTO `event_view_logs` VALUES (82, 'EVEN001', '2025-11-15 22:48:49.437054');
INSERT INTO `event_view_logs` VALUES (83, 'EVEN001', '2025-11-15 22:49:08.328414');
INSERT INTO `event_view_logs` VALUES (84, 'EVEN001', '2025-11-15 22:49:08.345596');
INSERT INTO `event_view_logs` VALUES (85, 'EVEN001', '2025-11-15 22:49:08.401157');
INSERT INTO `event_view_logs` VALUES (86, 'EVEN001', '2025-11-15 22:49:08.416651');
INSERT INTO `event_view_logs` VALUES (87, 'EVEN001', '2025-11-15 22:49:31.317298');
INSERT INTO `event_view_logs` VALUES (88, 'EVEN001', '2025-11-15 22:49:31.335901');
INSERT INTO `event_view_logs` VALUES (89, 'EVEN001', '2025-11-15 22:49:31.349767');
INSERT INTO `event_view_logs` VALUES (90, 'EVEN001', '2025-11-15 22:49:31.398488');
INSERT INTO `event_view_logs` VALUES (91, 'EVEN001', '2025-11-15 22:49:31.412921');
INSERT INTO `event_view_logs` VALUES (92, 'EVEN001', '2025-11-15 22:49:33.324058');
INSERT INTO `event_view_logs` VALUES (93, 'EVEN001', '2025-11-15 22:49:36.327144');
INSERT INTO `event_view_logs` VALUES (94, 'EVEN001', '2025-11-15 22:49:36.343810');
INSERT INTO `event_view_logs` VALUES (95, 'EVEN001', '2025-11-15 22:49:36.408085');
INSERT INTO `event_view_logs` VALUES (96, 'EVEN001', '2025-11-15 22:49:36.429281');
INSERT INTO `event_view_logs` VALUES (97, 'EVEN001', '2025-11-15 22:50:01.429735');
INSERT INTO `event_view_logs` VALUES (98, 'EVEN001', '2025-11-15 22:50:11.615960');
INSERT INTO `event_view_logs` VALUES (99, 'EVEN001', '2025-11-15 22:50:11.629860');
INSERT INTO `event_view_logs` VALUES (100, 'EVEN001', '2025-11-15 22:50:11.644641');
INSERT INTO `event_view_logs` VALUES (101, 'EVEN001', '2025-11-15 22:50:11.658069');
INSERT INTO `event_view_logs` VALUES (102, 'EVEN001', '2025-11-15 22:50:12.832465');
INSERT INTO `event_view_logs` VALUES (103, 'EVEN001', '2025-11-15 22:51:14.325987');
INSERT INTO `event_view_logs` VALUES (104, 'EVEN001', '2025-11-15 22:51:14.340255');
INSERT INTO `event_view_logs` VALUES (105, 'EVEN001', '2025-11-15 22:51:33.316065');
INSERT INTO `event_view_logs` VALUES (106, 'EVEN001', '2025-11-15 22:51:33.334081');
INSERT INTO `event_view_logs` VALUES (107, 'EVEN001', '2025-11-15 22:52:46.321815');
INSERT INTO `event_view_logs` VALUES (108, 'EVEN001', '2025-11-15 22:52:46.338313');
INSERT INTO `event_view_logs` VALUES (109, 'EVEN001', '2025-11-15 22:54:34.321788');
INSERT INTO `event_view_logs` VALUES (110, 'EVEN001', '2025-11-15 22:54:34.345624');
INSERT INTO `event_view_logs` VALUES (111, 'EVEN001', '2025-11-15 22:55:08.326233');
INSERT INTO `event_view_logs` VALUES (112, 'EVEN001', '2025-11-15 22:55:08.339340');
INSERT INTO `event_view_logs` VALUES (113, 'EVEN001', '2025-11-15 22:56:57.472165');
INSERT INTO `event_view_logs` VALUES (114, 'EVEN001', '2025-11-15 22:59:45.350167');
INSERT INTO `event_view_logs` VALUES (115, 'EVEN001', '2025-11-15 22:59:45.362758');
INSERT INTO `event_view_logs` VALUES (116, 'EVEN001', '2025-11-15 22:59:45.375306');
INSERT INTO `event_view_logs` VALUES (117, 'EVEN001', '2025-11-15 22:59:45.388396');
INSERT INTO `event_view_logs` VALUES (118, 'EVEN001', '2025-11-17 10:57:12.382374');
INSERT INTO `event_view_logs` VALUES (119, 'EVEN001', '2025-11-17 10:57:13.092624');
INSERT INTO `event_view_logs` VALUES (120, 'EVEN001', '2025-11-17 10:57:26.093425');
INSERT INTO `event_view_logs` VALUES (121, 'EVEN001', '2025-11-17 10:57:26.145432');
INSERT INTO `event_view_logs` VALUES (122, 'EVEN001', '2025-11-17 10:57:29.752903');
INSERT INTO `event_view_logs` VALUES (123, 'EVEN001', '2025-11-17 10:57:29.805044');
INSERT INTO `event_view_logs` VALUES (124, 'EVEN002', '2025-11-17 10:57:31.597923');
INSERT INTO `event_view_logs` VALUES (125, 'EVEN002', '2025-11-17 10:57:31.665981');
INSERT INTO `event_view_logs` VALUES (126, 'EVEN002', '2025-11-17 11:05:45.100118');
INSERT INTO `event_view_logs` VALUES (127, 'EVEN002', '2025-11-17 11:05:51.183093');
INSERT INTO `event_view_logs` VALUES (128, 'EVEN002', '2025-11-17 11:05:51.399249');
INSERT INTO `event_view_logs` VALUES (129, 'EVEN001', '2025-11-17 11:06:06.615174');
INSERT INTO `event_view_logs` VALUES (130, 'EVEN001', '2025-11-17 11:06:06.735204');
INSERT INTO `event_view_logs` VALUES (131, 'EVEN001', '2025-11-17 11:10:37.929734');
INSERT INTO `event_view_logs` VALUES (132, 'EVEN001', '2025-11-17 11:10:38.045568');
INSERT INTO `event_view_logs` VALUES (133, 'EVEN001', '2025-11-17 11:12:20.862482');
INSERT INTO `event_view_logs` VALUES (134, 'EVEN001', '2025-11-17 11:18:22.852524');
INSERT INTO `event_view_logs` VALUES (135, 'EVEN001', '2025-11-17 11:18:23.067027');
INSERT INTO `event_view_logs` VALUES (136, 'EVEN001', '2025-11-17 11:18:58.958563');
INSERT INTO `event_view_logs` VALUES (137, 'EVEN001', '2025-11-17 11:18:59.055500');
INSERT INTO `event_view_logs` VALUES (138, 'EVEN001', '2025-11-17 11:23:01.230249');
INSERT INTO `event_view_logs` VALUES (139, 'EVEN001', '2025-11-17 11:23:01.404114');
INSERT INTO `event_view_logs` VALUES (140, 'EVEN001', '2025-11-17 11:38:38.980047');
INSERT INTO `event_view_logs` VALUES (141, 'EVEN001', '2025-11-17 11:38:39.094332');
INSERT INTO `event_view_logs` VALUES (142, 'EVEN001', '2025-11-17 11:39:29.431532');
INSERT INTO `event_view_logs` VALUES (143, 'EVEN001', '2025-11-17 11:39:29.533875');
INSERT INTO `event_view_logs` VALUES (144, 'EVEN001', '2025-11-17 11:53:57.813424');
INSERT INTO `event_view_logs` VALUES (145, 'EVEN001', '2025-11-17 11:53:58.102624');
INSERT INTO `event_view_logs` VALUES (146, 'EVEN001', '2025-11-17 11:54:50.103981');
INSERT INTO `event_view_logs` VALUES (147, 'EVEN001', '2025-11-17 11:54:50.182914');
INSERT INTO `event_view_logs` VALUES (148, 'EVEN001', '2025-11-17 12:06:20.035115');
INSERT INTO `event_view_logs` VALUES (149, 'EVEN001', '2025-11-17 12:06:20.393756');
INSERT INTO `event_view_logs` VALUES (150, 'EVEN001', '2025-11-17 12:11:39.129545');
INSERT INTO `event_view_logs` VALUES (151, 'EVEN001', '2025-11-17 12:11:39.591972');
INSERT INTO `event_view_logs` VALUES (152, 'EVEN001', '2025-11-17 14:45:25.979698');
INSERT INTO `event_view_logs` VALUES (153, 'EVEN001', '2025-11-17 14:45:26.245731');
INSERT INTO `event_view_logs` VALUES (154, 'EVEN003', '2025-11-17 15:33:50.337451');
INSERT INTO `event_view_logs` VALUES (155, 'EVEN003', '2025-11-17 15:33:50.612602');
INSERT INTO `event_view_logs` VALUES (156, 'EVEN003', '2025-11-17 17:12:41.146786');
INSERT INTO `event_view_logs` VALUES (157, 'EVEN003', '2025-11-17 17:12:41.655834');
INSERT INTO `event_view_logs` VALUES (158, 'EVEN003', '2025-11-17 17:13:05.114628');
INSERT INTO `event_view_logs` VALUES (159, 'EVEN003', '2025-11-17 17:13:05.246686');
INSERT INTO `event_view_logs` VALUES (160, 'EVEN003', '2025-11-17 17:27:51.105203');
INSERT INTO `event_view_logs` VALUES (161, 'EVEN003', '2025-11-17 17:27:51.521475');
INSERT INTO `event_view_logs` VALUES (162, 'EVEN008', '2025-11-17 17:28:09.232506');
INSERT INTO `event_view_logs` VALUES (163, 'EVEN008', '2025-11-17 17:28:09.329909');
INSERT INTO `event_view_logs` VALUES (164, 'EVEN010', '2025-11-17 17:30:39.670702');
INSERT INTO `event_view_logs` VALUES (165, 'EVEN010', '2025-11-17 17:30:40.151060');
INSERT INTO `event_view_logs` VALUES (166, 'EVEN003', '2025-11-19 09:39:28.515989');
INSERT INTO `event_view_logs` VALUES (167, 'EVEN003', '2025-11-19 09:39:29.199387');
INSERT INTO `event_view_logs` VALUES (168, 'EVEN010', '2025-11-19 11:45:00.098469');
INSERT INTO `event_view_logs` VALUES (169, 'EVEN010', '2025-11-19 11:45:00.328404');
INSERT INTO `event_view_logs` VALUES (170, 'EVEN004', '2025-11-19 15:05:18.904084');
INSERT INTO `event_view_logs` VALUES (171, 'EVEN004', '2025-11-19 15:05:19.180402');
INSERT INTO `event_view_logs` VALUES (172, 'EVEN004', '2025-11-19 15:05:43.250717');
INSERT INTO `event_view_logs` VALUES (173, 'EVEN004', '2025-11-19 15:05:43.389315');
INSERT INTO `event_view_logs` VALUES (174, 'EVEN004', '2025-11-19 15:13:49.904678');
INSERT INTO `event_view_logs` VALUES (175, 'EVEN004', '2025-11-19 15:13:49.992391');
INSERT INTO `event_view_logs` VALUES (176, 'EVEN004', '2025-11-19 15:13:59.234114');
INSERT INTO `event_view_logs` VALUES (177, 'EVEN004', '2025-11-19 15:13:59.303590');
INSERT INTO `event_view_logs` VALUES (178, 'EVEN001', '2025-11-19 15:14:09.321889');
INSERT INTO `event_view_logs` VALUES (179, 'EVEN001', '2025-11-19 15:14:09.366912');
INSERT INTO `event_view_logs` VALUES (180, 'EVEN001', '2025-11-19 15:23:43.853052');
INSERT INTO `event_view_logs` VALUES (181, 'EVEN001', '2025-11-19 15:23:43.964884');
INSERT INTO `event_view_logs` VALUES (182, 'EVEN001', '2025-11-19 15:37:05.271302');
INSERT INTO `event_view_logs` VALUES (183, 'EVEN001', '2025-11-19 15:37:06.021949');
INSERT INTO `event_view_logs` VALUES (184, 'EVEN004', '2025-11-19 15:41:33.392557');
INSERT INTO `event_view_logs` VALUES (185, 'EVEN004', '2025-11-19 15:41:33.478034');
INSERT INTO `event_view_logs` VALUES (186, 'EVEN004', '2025-11-19 15:47:44.395722');
INSERT INTO `event_view_logs` VALUES (187, 'EVEN004', '2025-11-19 15:47:44.670523');
INSERT INTO `event_view_logs` VALUES (188, 'EVEN001', '2025-11-19 15:48:41.508761');
INSERT INTO `event_view_logs` VALUES (189, 'EVEN001', '2025-11-19 15:48:41.593808');
INSERT INTO `event_view_logs` VALUES (190, 'EVEN001', '2025-11-19 15:51:08.138028');
INSERT INTO `event_view_logs` VALUES (191, 'EVEN001', '2025-11-19 15:51:08.319696');
INSERT INTO `event_view_logs` VALUES (192, 'EVEN011', '2025-11-19 15:52:23.610627');
INSERT INTO `event_view_logs` VALUES (193, 'EVEN011', '2025-11-19 15:52:23.672842');
INSERT INTO `event_view_logs` VALUES (194, 'EVEN001', '2025-11-19 15:56:14.762509');
INSERT INTO `event_view_logs` VALUES (195, 'EVEN001', '2025-11-19 15:56:14.941046');
INSERT INTO `event_view_logs` VALUES (196, 'EVEN001', '2025-11-19 16:30:25.906555');
INSERT INTO `event_view_logs` VALUES (197, 'EVEN001', '2025-11-19 16:30:26.056990');
INSERT INTO `event_view_logs` VALUES (198, 'EVEN002', '2025-11-19 16:30:38.951302');
INSERT INTO `event_view_logs` VALUES (199, 'EVEN002', '2025-11-19 16:30:39.040752');
INSERT INTO `event_view_logs` VALUES (200, 'EVEN010', '2025-11-19 16:30:44.389158');
INSERT INTO `event_view_logs` VALUES (201, 'EVEN010', '2025-11-19 16:30:44.447756');
INSERT INTO `event_view_logs` VALUES (202, 'EVEN003', '2025-11-19 16:30:55.477253');
INSERT INTO `event_view_logs` VALUES (203, 'EVEN003', '2025-11-19 16:30:55.529007');
INSERT INTO `event_view_logs` VALUES (204, 'EVEN001', '2025-11-19 16:41:26.462619');
INSERT INTO `event_view_logs` VALUES (205, 'EVEN001', '2025-11-19 16:41:27.388996');
INSERT INTO `event_view_logs` VALUES (206, 'EVEN001', '2025-11-19 16:51:07.203119');
INSERT INTO `event_view_logs` VALUES (207, 'EVEN001', '2025-11-19 16:51:09.074366');
INSERT INTO `event_view_logs` VALUES (208, 'EVEN003', '2025-11-19 17:03:50.005630');
INSERT INTO `event_view_logs` VALUES (209, 'EVEN003', '2025-11-19 17:03:50.368388');
INSERT INTO `event_view_logs` VALUES (210, 'EVEN003', '2025-11-19 17:05:05.651367');
INSERT INTO `event_view_logs` VALUES (211, 'EVEN003', '2025-11-19 17:05:05.834259');
INSERT INTO `event_view_logs` VALUES (212, 'EVEN003', '2025-11-19 17:05:05.916924');
INSERT INTO `event_view_logs` VALUES (213, 'EVEN003', '2025-11-19 17:05:05.992785');
INSERT INTO `event_view_logs` VALUES (214, 'EVEN003', '2025-11-19 17:05:06.069574');
INSERT INTO `event_view_logs` VALUES (215, 'EVEN003', '2025-11-19 17:05:06.156562');
INSERT INTO `event_view_logs` VALUES (216, 'EVEN003', '2025-11-19 17:05:09.387155');
INSERT INTO `event_view_logs` VALUES (217, 'EVEN001', '2025-11-19 17:21:43.161166');
INSERT INTO `event_view_logs` VALUES (218, 'EVEN001', '2025-11-19 17:21:43.325575');
INSERT INTO `event_view_logs` VALUES (219, 'EVEN003', '2025-11-19 22:03:34.757404');
INSERT INTO `event_view_logs` VALUES (220, 'EVEN003', '2025-11-19 22:03:35.205119');
INSERT INTO `event_view_logs` VALUES (221, 'EVEN002', '2025-11-19 22:05:41.464277');
INSERT INTO `event_view_logs` VALUES (222, 'EVEN002', '2025-11-19 22:05:41.615528');
INSERT INTO `event_view_logs` VALUES (223, 'EVEN003', '2025-11-19 22:06:01.271206');
INSERT INTO `event_view_logs` VALUES (224, 'EVEN003', '2025-11-19 22:06:01.333431');
INSERT INTO `event_view_logs` VALUES (225, 'EVEN003', '2025-11-19 22:08:01.408241');
INSERT INTO `event_view_logs` VALUES (226, 'EVEN003', '2025-11-19 22:08:01.585853');
INSERT INTO `event_view_logs` VALUES (227, 'EVEN003', '2025-11-19 22:08:32.118590');
INSERT INTO `event_view_logs` VALUES (228, 'EVEN004', '2025-11-19 22:09:19.556899');
INSERT INTO `event_view_logs` VALUES (229, 'EVEN004', '2025-11-19 22:09:19.645873');
INSERT INTO `event_view_logs` VALUES (230, 'EVEN004', '2025-11-19 22:21:11.754649');
INSERT INTO `event_view_logs` VALUES (231, 'EVEN004', '2025-11-19 22:21:11.917531');
INSERT INTO `event_view_logs` VALUES (232, 'EVEN003', '2025-11-19 22:21:30.625217');
INSERT INTO `event_view_logs` VALUES (233, 'EVEN003', '2025-11-19 22:21:30.696465');
INSERT INTO `event_view_logs` VALUES (234, 'EVEN010', '2025-11-19 22:21:45.119769');
INSERT INTO `event_view_logs` VALUES (235, 'EVEN010', '2025-11-19 22:21:45.194111');
INSERT INTO `event_view_logs` VALUES (236, 'EVEN011', '2025-11-19 22:22:09.785581');
INSERT INTO `event_view_logs` VALUES (237, 'EVEN011', '2025-11-19 22:22:09.844038');
INSERT INTO `event_view_logs` VALUES (238, 'EVEN004', '2025-11-19 22:22:48.879506');
INSERT INTO `event_view_logs` VALUES (239, 'EVEN004', '2025-11-19 22:22:48.941264');
INSERT INTO `event_view_logs` VALUES (240, 'EVEN004', '2025-11-19 22:23:28.651331');
INSERT INTO `event_view_logs` VALUES (241, 'EVEN004', '2025-11-19 22:23:28.727914');
INSERT INTO `event_view_logs` VALUES (242, 'EVEN003', '2025-11-19 22:23:40.470193');
INSERT INTO `event_view_logs` VALUES (243, 'EVEN003', '2025-11-19 22:23:40.526420');
INSERT INTO `event_view_logs` VALUES (244, 'EVEN007', '2025-11-19 22:25:41.129983');
INSERT INTO `event_view_logs` VALUES (245, 'EVEN007', '2025-11-19 22:25:41.337156');
INSERT INTO `event_view_logs` VALUES (246, 'EVEN003', '2025-11-19 22:25:45.961881');
INSERT INTO `event_view_logs` VALUES (247, 'EVEN003', '2025-11-19 22:25:46.059245');
INSERT INTO `event_view_logs` VALUES (248, 'EVEN004', '2025-11-19 22:25:48.255050');
INSERT INTO `event_view_logs` VALUES (249, 'EVEN004', '2025-11-19 22:25:48.320048');
INSERT INTO `event_view_logs` VALUES (250, 'EVEN002', '2025-11-19 22:25:50.259269');
INSERT INTO `event_view_logs` VALUES (251, 'EVEN002', '2025-11-19 22:25:50.308603');
INSERT INTO `event_view_logs` VALUES (252, 'EVEN001', '2025-11-19 22:25:52.187468');
INSERT INTO `event_view_logs` VALUES (253, 'EVEN001', '2025-11-19 22:25:52.235821');
INSERT INTO `event_view_logs` VALUES (254, 'EVEN010', '2025-11-19 22:25:59.245638');
INSERT INTO `event_view_logs` VALUES (255, 'EVEN010', '2025-11-19 22:25:59.333146');
INSERT INTO `event_view_logs` VALUES (256, 'EVEN007', '2025-11-19 22:26:09.024730');
INSERT INTO `event_view_logs` VALUES (257, 'EVEN007', '2025-11-19 22:26:09.074893');
INSERT INTO `event_view_logs` VALUES (258, 'EVEN004', '2025-11-19 22:26:12.486990');
INSERT INTO `event_view_logs` VALUES (259, 'EVEN004', '2025-11-19 22:26:12.531205');
INSERT INTO `event_view_logs` VALUES (260, 'EVEN004', '2025-11-19 22:32:10.337064');
INSERT INTO `event_view_logs` VALUES (261, 'EVEN004', '2025-11-19 22:32:10.655748');
INSERT INTO `event_view_logs` VALUES (262, 'EVEN007', '2025-11-19 22:35:33.458631');
INSERT INTO `event_view_logs` VALUES (263, 'EVEN007', '2025-11-19 22:35:33.519134');
INSERT INTO `event_view_logs` VALUES (264, 'EVEN007', '2025-11-19 22:36:42.416052');
INSERT INTO `event_view_logs` VALUES (265, 'EVEN007', '2025-11-19 22:36:42.477227');
INSERT INTO `event_view_logs` VALUES (266, 'EVEN010', '2025-11-19 22:51:19.915662');
INSERT INTO `event_view_logs` VALUES (267, 'EVEN010', '2025-11-19 22:51:20.081017');
INSERT INTO `event_view_logs` VALUES (268, 'EVEN004', '2025-11-19 22:51:58.187914');
INSERT INTO `event_view_logs` VALUES (269, 'EVEN004', '2025-11-19 22:51:58.294409');
INSERT INTO `event_view_logs` VALUES (270, 'EVEN013', '2025-11-19 22:55:18.971590');
INSERT INTO `event_view_logs` VALUES (271, 'EVEN013', '2025-11-19 22:55:19.064353');
INSERT INTO `event_view_logs` VALUES (272, 'EVEN013', '2025-11-19 22:55:33.232556');
INSERT INTO `event_view_logs` VALUES (273, 'EVEN013', '2025-11-19 22:55:33.317079');
INSERT INTO `event_view_logs` VALUES (274, 'EVEN013', '2025-11-19 22:56:02.232102');
INSERT INTO `event_view_logs` VALUES (275, 'EVEN013', '2025-11-19 22:56:02.329014');
INSERT INTO `event_view_logs` VALUES (276, 'EVEN013', '2025-11-19 22:56:15.047436');
INSERT INTO `event_view_logs` VALUES (277, 'EVEN013', '2025-11-19 22:57:51.191088');
INSERT INTO `event_view_logs` VALUES (278, 'EVEN013', '2025-11-19 22:57:58.651977');
INSERT INTO `event_view_logs` VALUES (279, 'EVEN013', '2025-11-19 22:58:36.254102');
INSERT INTO `event_view_logs` VALUES (280, 'EVEN013', '2025-11-19 22:58:36.324709');
INSERT INTO `event_view_logs` VALUES (281, 'EVEN013', '2025-11-19 22:58:46.018574');
INSERT INTO `event_view_logs` VALUES (282, 'EVEN013', '2025-11-19 22:58:46.087455');
INSERT INTO `event_view_logs` VALUES (283, 'EVEN004', '2025-11-19 22:58:47.545440');
INSERT INTO `event_view_logs` VALUES (284, 'EVEN004', '2025-11-19 22:58:47.611288');
INSERT INTO `event_view_logs` VALUES (285, 'EVEN003', '2025-11-19 23:02:10.111279');
INSERT INTO `event_view_logs` VALUES (286, 'EVEN003', '2025-11-19 23:02:10.189984');
INSERT INTO `event_view_logs` VALUES (287, 'EVEN003', '2025-11-19 23:02:10.248545');
INSERT INTO `event_view_logs` VALUES (288, 'EVEN003', '2025-11-19 23:02:10.365035');
INSERT INTO `event_view_logs` VALUES (289, 'EVEN003', '2025-11-19 23:02:10.415690');
INSERT INTO `event_view_logs` VALUES (290, 'EVEN003', '2025-11-19 23:02:10.478074');
INSERT INTO `event_view_logs` VALUES (291, 'EVEN003', '2025-11-20 11:06:07.039845');
INSERT INTO `event_view_logs` VALUES (292, 'EVEN003', '2025-11-20 11:06:08.550032');
INSERT INTO `event_view_logs` VALUES (293, 'EVEN003', '2025-11-20 11:06:08.638258');
INSERT INTO `event_view_logs` VALUES (294, 'EVEN003', '2025-11-20 11:06:08.706598');
INSERT INTO `event_view_logs` VALUES (295, 'EVEN003', '2025-11-20 11:06:08.758309');
INSERT INTO `event_view_logs` VALUES (296, 'EVEN003', '2025-11-20 11:06:08.824998');
INSERT INTO `event_view_logs` VALUES (297, 'EVEN003', '2025-11-20 11:07:42.862753');
INSERT INTO `event_view_logs` VALUES (298, 'EVEN003', '2025-11-20 11:07:43.127316');
INSERT INTO `event_view_logs` VALUES (299, 'EVEN003', '2025-11-20 11:07:43.288382');
INSERT INTO `event_view_logs` VALUES (300, 'EVEN003', '2025-11-20 11:07:43.397692');
INSERT INTO `event_view_logs` VALUES (301, 'EVEN003', '2025-11-20 11:07:43.480245');
INSERT INTO `event_view_logs` VALUES (302, 'EVEN003', '2025-11-20 11:07:43.611960');
INSERT INTO `event_view_logs` VALUES (303, 'EVEN010', '2025-11-20 11:18:37.794837');
INSERT INTO `event_view_logs` VALUES (304, 'EVEN010', '2025-11-20 11:18:39.401381');
INSERT INTO `event_view_logs` VALUES (305, 'EVEN003', '2025-11-20 11:51:54.038548');
INSERT INTO `event_view_logs` VALUES (306, 'EVEN003', '2025-11-20 11:51:54.149672');
INSERT INTO `event_view_logs` VALUES (307, 'EVEN004', '2025-11-21 13:56:57.506299');
INSERT INTO `event_view_logs` VALUES (308, 'EVEN004', '2025-11-21 13:56:58.049324');
INSERT INTO `event_view_logs` VALUES (309, 'EVEN011', '2025-11-21 13:57:07.447507');
INSERT INTO `event_view_logs` VALUES (310, 'EVEN011', '2025-11-21 13:57:07.514960');
INSERT INTO `event_view_logs` VALUES (311, 'EVEN012', '2025-11-21 13:57:56.647995');
INSERT INTO `event_view_logs` VALUES (312, 'EVEN012', '2025-11-21 13:57:56.691550');
INSERT INTO `event_view_logs` VALUES (313, 'EVEN012', '2025-11-21 14:16:18.240450');
INSERT INTO `event_view_logs` VALUES (314, 'EVEN012', '2025-11-21 14:16:18.411202');
INSERT INTO `event_view_logs` VALUES (315, 'EVEN010', '2025-11-21 14:21:45.954340');
INSERT INTO `event_view_logs` VALUES (316, 'EVEN010', '2025-11-21 14:21:46.005594');
INSERT INTO `event_view_logs` VALUES (317, 'EVEN002', '2025-11-21 14:31:55.595195');
INSERT INTO `event_view_logs` VALUES (318, 'EVEN002', '2025-11-21 14:31:56.003420');
INSERT INTO `event_view_logs` VALUES (319, 'EVEN004', '2025-11-21 14:33:07.496803');
INSERT INTO `event_view_logs` VALUES (320, 'EVEN004', '2025-11-21 14:33:07.600115');
INSERT INTO `event_view_logs` VALUES (321, 'EVEN002', '2025-11-21 14:34:39.313746');
INSERT INTO `event_view_logs` VALUES (322, 'EVEN002', '2025-11-21 14:34:39.379541');
INSERT INTO `event_view_logs` VALUES (323, 'EVEN001', '2025-11-21 14:43:11.635348');
INSERT INTO `event_view_logs` VALUES (324, 'EVEN001', '2025-11-21 14:43:11.804359');
INSERT INTO `event_view_logs` VALUES (325, 'EVEN011', '2025-11-21 14:43:27.647000');
INSERT INTO `event_view_logs` VALUES (326, 'EVEN011', '2025-11-21 14:43:27.723808');
INSERT INTO `event_view_logs` VALUES (327, 'EVEN011', '2025-11-21 14:44:07.500103');
INSERT INTO `event_view_logs` VALUES (328, 'EVEN011', '2025-11-21 14:44:07.620744');
INSERT INTO `event_view_logs` VALUES (329, 'EVEN002', '2025-11-21 14:45:08.784503');
INSERT INTO `event_view_logs` VALUES (330, 'EVEN002', '2025-11-21 14:45:08.876175');
INSERT INTO `event_view_logs` VALUES (331, 'EVEN002', '2025-11-21 14:48:26.841010');
INSERT INTO `event_view_logs` VALUES (332, 'EVEN002', '2025-11-21 14:48:29.196901');
INSERT INTO `event_view_logs` VALUES (333, 'EVEN002', '2025-11-21 22:09:27.103540');
INSERT INTO `event_view_logs` VALUES (334, 'EVEN002', '2025-11-21 22:09:27.487892');
INSERT INTO `event_view_logs` VALUES (335, 'EVEN010', '2025-11-21 22:10:58.236642');
INSERT INTO `event_view_logs` VALUES (336, 'EVEN010', '2025-11-21 22:10:58.393606');
INSERT INTO `event_view_logs` VALUES (337, 'EVEN002', '2025-11-21 22:22:08.011363');
INSERT INTO `event_view_logs` VALUES (338, 'EVEN002', '2025-11-21 22:22:08.272392');
INSERT INTO `event_view_logs` VALUES (339, 'EVEN010', '2025-11-21 22:35:34.499921');
INSERT INTO `event_view_logs` VALUES (340, 'EVEN010', '2025-11-21 22:35:34.851800');
INSERT INTO `event_view_logs` VALUES (341, 'EVEN004', '2025-11-21 22:35:58.215538');
INSERT INTO `event_view_logs` VALUES (342, 'EVEN004', '2025-11-21 22:35:58.422261');
INSERT INTO `event_view_logs` VALUES (343, 'EVEN003', '2025-11-21 22:46:32.463983');
INSERT INTO `event_view_logs` VALUES (344, 'EVEN003', '2025-11-21 22:46:34.126169');
INSERT INTO `event_view_logs` VALUES (345, 'EVEN010', '2025-11-21 22:46:55.973977');
INSERT INTO `event_view_logs` VALUES (346, 'EVEN002', '2025-11-21 22:47:09.746613');
INSERT INTO `event_view_logs` VALUES (347, 'EVEN003', '2025-11-21 22:47:17.409451');
INSERT INTO `event_view_logs` VALUES (348, 'EVEN003', '2025-11-21 23:06:12.147725');
INSERT INTO `event_view_logs` VALUES (349, 'EVEN003', '2025-11-21 23:06:12.850552');
INSERT INTO `event_view_logs` VALUES (350, 'EVEN003', '2025-11-21 23:08:36.148882');
INSERT INTO `event_view_logs` VALUES (351, 'EVEN003', '2025-11-21 23:08:36.724627');
INSERT INTO `event_view_logs` VALUES (352, 'EVEN003', '2025-11-21 23:09:30.814382');
INSERT INTO `event_view_logs` VALUES (353, 'EVEN003', '2025-11-21 23:09:31.182926');
INSERT INTO `event_view_logs` VALUES (354, 'EVEN002', '2025-11-22 16:14:43.651402');
INSERT INTO `event_view_logs` VALUES (355, 'EVEN002', '2025-11-22 16:14:44.563571');
INSERT INTO `event_view_logs` VALUES (356, 'EVEN001', '2025-11-22 16:16:26.833180');
INSERT INTO `event_view_logs` VALUES (357, 'EVEN001', '2025-11-22 16:16:27.003020');
INSERT INTO `event_view_logs` VALUES (358, 'EVEN003', '2025-11-22 16:16:34.772297');
INSERT INTO `event_view_logs` VALUES (359, 'EVEN003', '2025-11-22 16:16:34.877162');
INSERT INTO `event_view_logs` VALUES (360, 'EVEN003', '2025-11-22 16:19:02.856526');
INSERT INTO `event_view_logs` VALUES (361, 'EVEN003', '2025-11-22 16:19:03.485189');
INSERT INTO `event_view_logs` VALUES (362, 'EVEN003', '2025-11-22 16:21:15.961462');
INSERT INTO `event_view_logs` VALUES (363, 'EVEN003', '2025-11-22 16:21:16.889244');
INSERT INTO `event_view_logs` VALUES (364, 'EVEN003', '2025-11-22 16:32:43.479173');
INSERT INTO `event_view_logs` VALUES (365, 'EVEN003', '2025-11-22 16:32:44.264998');
INSERT INTO `event_view_logs` VALUES (366, 'EVEN003', '2025-11-22 16:45:40.251866');
INSERT INTO `event_view_logs` VALUES (367, 'EVEN003', '2025-11-22 16:45:41.132334');
INSERT INTO `event_view_logs` VALUES (368, 'EVEN003', '2025-11-22 16:46:16.934221');
INSERT INTO `event_view_logs` VALUES (369, 'EVEN003', '2025-11-22 16:46:17.703356');
INSERT INTO `event_view_logs` VALUES (370, 'EVEN003', '2025-11-22 17:06:43.141636');
INSERT INTO `event_view_logs` VALUES (371, 'EVEN003', '2025-11-22 17:06:49.002584');
INSERT INTO `event_view_logs` VALUES (372, 'EVEN003', '2025-11-22 17:25:57.450459');
INSERT INTO `event_view_logs` VALUES (373, 'EVEN003', '2025-11-22 17:25:57.820667');
INSERT INTO `event_view_logs` VALUES (374, 'EVEN003', '2025-11-22 18:05:57.986847');
INSERT INTO `event_view_logs` VALUES (375, 'EVEN003', '2025-11-22 18:05:58.195969');
INSERT INTO `event_view_logs` VALUES (376, 'EVEN003', '2025-11-22 18:10:44.402538');
INSERT INTO `event_view_logs` VALUES (377, 'EVEN003', '2025-11-22 18:10:44.664021');
INSERT INTO `event_view_logs` VALUES (378, 'EVEN004', '2025-11-22 21:19:16.226812');
INSERT INTO `event_view_logs` VALUES (379, 'EVEN004', '2025-11-22 21:19:16.583135');
INSERT INTO `event_view_logs` VALUES (380, 'EVEN004', '2025-11-22 21:20:32.142857');
INSERT INTO `event_view_logs` VALUES (381, 'EVEN004', '2025-11-22 21:20:32.297043');
INSERT INTO `event_view_logs` VALUES (382, 'EVEN003', '2025-11-22 21:21:06.649763');
INSERT INTO `event_view_logs` VALUES (383, 'EVEN003', '2025-11-22 21:21:06.741248');
INSERT INTO `event_view_logs` VALUES (384, 'EVEN004', '2025-11-22 21:55:27.039538');
INSERT INTO `event_view_logs` VALUES (385, 'EVEN004', '2025-11-22 21:55:32.288536');
INSERT INTO `event_view_logs` VALUES (386, 'EVEN003', '2025-11-22 21:55:52.205377');
INSERT INTO `event_view_logs` VALUES (387, 'EVEN003', '2025-11-22 21:55:52.347901');
INSERT INTO `event_view_logs` VALUES (388, 'EVEN003', '2025-11-22 22:15:36.240988');
INSERT INTO `event_view_logs` VALUES (389, 'EVEN003', '2025-11-22 22:15:37.586924');
INSERT INTO `event_view_logs` VALUES (390, 'EVEN003', '2025-11-22 22:15:48.618579');
INSERT INTO `event_view_logs` VALUES (391, 'EVEN003', '2025-11-22 22:15:48.691600');
INSERT INTO `event_view_logs` VALUES (392, 'EVEN003', '2025-11-22 22:17:50.378007');
INSERT INTO `event_view_logs` VALUES (393, 'EVEN003', '2025-11-22 22:17:52.015787');
INSERT INTO `event_view_logs` VALUES (394, 'EVEN006', '2025-11-22 22:52:20.875012');
INSERT INTO `event_view_logs` VALUES (395, 'EVEN006', '2025-11-22 22:52:22.492755');
INSERT INTO `event_view_logs` VALUES (396, 'EVEN001', '2025-11-22 22:52:38.248505');
INSERT INTO `event_view_logs` VALUES (397, 'EVEN001', '2025-11-22 22:52:38.349579');
INSERT INTO `event_view_logs` VALUES (398, 'EVEN001', '2025-11-22 22:53:58.517826');
INSERT INTO `event_view_logs` VALUES (399, 'EVEN001', '2025-11-22 22:53:58.704083');
INSERT INTO `event_view_logs` VALUES (400, 'EVEN001', '2025-11-22 22:56:25.156246');
INSERT INTO `event_view_logs` VALUES (401, 'EVEN001', '2025-11-22 22:56:25.309152');
INSERT INTO `event_view_logs` VALUES (402, 'EVEN003', '2025-11-22 23:13:33.267676');
INSERT INTO `event_view_logs` VALUES (403, 'EVEN003', '2025-11-22 23:13:33.441922');
INSERT INTO `event_view_logs` VALUES (404, 'EVEN003', '2025-11-23 10:14:42.635877');
INSERT INTO `event_view_logs` VALUES (405, 'EVEN003', '2025-11-23 10:14:44.141572');
INSERT INTO `event_view_logs` VALUES (406, 'EVEN003', '2025-11-23 10:14:44.375416');
INSERT INTO `event_view_logs` VALUES (407, 'EVEN003', '2025-11-23 10:14:45.139550');
INSERT INTO `event_view_logs` VALUES (408, 'EVEN003', '2025-11-23 10:14:45.471934');
INSERT INTO `event_view_logs` VALUES (409, 'EVEN003', '2025-11-23 10:14:45.569053');
INSERT INTO `event_view_logs` VALUES (410, 'EVEN003', '2025-11-23 10:14:51.038915');
INSERT INTO `event_view_logs` VALUES (411, 'EVEN003', '2025-11-23 10:14:51.127378');
INSERT INTO `event_view_logs` VALUES (412, 'EVEN003', '2025-11-23 10:14:51.203690');
INSERT INTO `event_view_logs` VALUES (413, 'EVEN003', '2025-11-23 10:14:51.283768');
INSERT INTO `event_view_logs` VALUES (414, 'EVEN003', '2025-11-23 10:14:51.352321');
INSERT INTO `event_view_logs` VALUES (415, 'EVEN003', '2025-11-23 10:14:51.413216');
INSERT INTO `event_view_logs` VALUES (416, 'EVEN003', '2025-11-23 10:14:59.442766');
INSERT INTO `event_view_logs` VALUES (417, 'EVEN003', '2025-11-23 10:15:34.369248');
INSERT INTO `event_view_logs` VALUES (418, 'EVEN003', '2025-11-23 10:17:14.338722');
INSERT INTO `event_view_logs` VALUES (419, 'EVEN003', '2025-11-23 10:17:14.792432');
INSERT INTO `event_view_logs` VALUES (420, 'EVEN003', '2025-11-23 10:17:14.946910');
INSERT INTO `event_view_logs` VALUES (421, 'EVEN003', '2025-11-23 10:17:15.058180');
INSERT INTO `event_view_logs` VALUES (422, 'EVEN003', '2025-11-23 10:17:15.265791');
INSERT INTO `event_view_logs` VALUES (423, 'EVEN003', '2025-11-23 10:17:15.357139');
INSERT INTO `event_view_logs` VALUES (424, 'EVEN003', '2025-11-23 10:17:17.208853');
INSERT INTO `event_view_logs` VALUES (425, 'EVEN003', '2025-11-23 10:17:17.273997');
INSERT INTO `event_view_logs` VALUES (426, 'EVEN003', '2025-11-23 10:17:17.333662');
INSERT INTO `event_view_logs` VALUES (427, 'EVEN003', '2025-11-23 10:17:17.410313');
INSERT INTO `event_view_logs` VALUES (428, 'EVEN003', '2025-11-23 10:17:17.486696');
INSERT INTO `event_view_logs` VALUES (429, 'EVEN003', '2025-11-23 10:17:17.566073');
INSERT INTO `event_view_logs` VALUES (430, 'EVEN003', '2025-11-23 10:17:29.693061');
INSERT INTO `event_view_logs` VALUES (431, 'EVEN003', '2025-11-23 10:17:29.751446');
INSERT INTO `event_view_logs` VALUES (432, 'EVEN003', '2025-11-23 10:17:29.801817');
INSERT INTO `event_view_logs` VALUES (433, 'EVEN003', '2025-11-23 10:17:29.855986');
INSERT INTO `event_view_logs` VALUES (434, 'EVEN003', '2025-11-23 10:17:29.933418');
INSERT INTO `event_view_logs` VALUES (435, 'EVEN003', '2025-11-23 10:17:29.995422');
INSERT INTO `event_view_logs` VALUES (436, 'EVEN003', '2025-11-23 10:19:27.931174');
INSERT INTO `event_view_logs` VALUES (437, 'EVEN003', '2025-11-23 10:20:39.481702');
INSERT INTO `event_view_logs` VALUES (438, 'EVEN003', '2025-11-23 10:20:39.661340');
INSERT INTO `event_view_logs` VALUES (439, 'EVEN003', '2025-11-23 10:20:39.791034');
INSERT INTO `event_view_logs` VALUES (440, 'EVEN003', '2025-11-23 10:20:39.864319');
INSERT INTO `event_view_logs` VALUES (441, 'EVEN003', '2025-11-23 10:20:39.948971');
INSERT INTO `event_view_logs` VALUES (442, 'EVEN003', '2025-11-23 10:20:40.037203');
INSERT INTO `event_view_logs` VALUES (443, 'EVEN003', '2025-11-23 10:28:10.650589');
INSERT INTO `event_view_logs` VALUES (444, 'EVEN003', '2025-11-23 10:28:11.234797');
INSERT INTO `event_view_logs` VALUES (445, 'EVEN003', '2025-11-23 10:28:11.373127');
INSERT INTO `event_view_logs` VALUES (446, 'EVEN003', '2025-11-23 10:28:11.507261');
INSERT INTO `event_view_logs` VALUES (447, 'EVEN003', '2025-11-23 10:28:11.593619');
INSERT INTO `event_view_logs` VALUES (448, 'EVEN003', '2025-11-23 10:28:11.768833');
INSERT INTO `event_view_logs` VALUES (449, 'EVEN003', '2025-11-23 10:31:48.848529');
INSERT INTO `event_view_logs` VALUES (450, 'EVEN003', '2025-11-23 10:31:49.018423');
INSERT INTO `event_view_logs` VALUES (451, 'EVEN003', '2025-11-23 10:31:49.119273');
INSERT INTO `event_view_logs` VALUES (452, 'EVEN003', '2025-11-23 10:31:49.267547');
INSERT INTO `event_view_logs` VALUES (453, 'EVEN003', '2025-11-23 10:31:49.425825');
INSERT INTO `event_view_logs` VALUES (454, 'EVEN003', '2025-11-23 10:31:49.521858');
INSERT INTO `event_view_logs` VALUES (455, 'EVEN003', '2025-11-23 10:31:58.831286');
INSERT INTO `event_view_logs` VALUES (456, 'EVEN003', '2025-11-23 10:31:58.946707');
INSERT INTO `event_view_logs` VALUES (457, 'EVEN003', '2025-11-23 10:31:59.031707');
INSERT INTO `event_view_logs` VALUES (458, 'EVEN003', '2025-11-23 10:31:59.110147');
INSERT INTO `event_view_logs` VALUES (459, 'EVEN003', '2025-11-23 10:31:59.205613');
INSERT INTO `event_view_logs` VALUES (460, 'EVEN003', '2025-11-23 10:31:59.358325');
INSERT INTO `event_view_logs` VALUES (461, 'EVEN003', '2025-11-23 10:32:02.944631');
INSERT INTO `event_view_logs` VALUES (462, 'EVEN003', '2025-11-23 10:32:29.472768');
INSERT INTO `event_view_logs` VALUES (463, 'EVEN003', '2025-11-23 10:32:29.593714');
INSERT INTO `event_view_logs` VALUES (464, 'EVEN003', '2025-11-23 10:32:43.207696');
INSERT INTO `event_view_logs` VALUES (465, 'EVEN003', '2025-11-23 10:32:43.320035');
INSERT INTO `event_view_logs` VALUES (466, 'EVEN003', '2025-11-23 10:32:52.130162');
INSERT INTO `event_view_logs` VALUES (467, 'EVEN003', '2025-11-23 10:32:52.210952');
INSERT INTO `event_view_logs` VALUES (468, 'EVEN003', '2025-11-23 10:33:29.865372');
INSERT INTO `event_view_logs` VALUES (469, 'EVEN003', '2025-11-23 10:33:30.389799');
INSERT INTO `event_view_logs` VALUES (470, 'EVEN003', '2025-11-23 10:52:50.432760');
INSERT INTO `event_view_logs` VALUES (471, 'EVEN003', '2025-11-23 10:52:50.743522');
INSERT INTO `event_view_logs` VALUES (472, 'EVEN003', '2025-11-23 10:55:01.556419');
INSERT INTO `event_view_logs` VALUES (473, 'EVEN003', '2025-11-23 10:55:01.895853');
INSERT INTO `event_view_logs` VALUES (474, 'EVEN003', '2025-11-23 11:05:58.586962');
INSERT INTO `event_view_logs` VALUES (475, 'EVEN003', '2025-11-23 11:05:59.541920');
INSERT INTO `event_view_logs` VALUES (476, 'EVEN003', '2025-11-23 11:06:21.730537');
INSERT INTO `event_view_logs` VALUES (477, 'EVEN003', '2025-11-23 11:06:22.844839');
INSERT INTO `event_view_logs` VALUES (478, 'EVEN003', '2025-11-23 11:23:40.534919');
INSERT INTO `event_view_logs` VALUES (479, 'EVEN003', '2025-11-23 11:23:40.901065');
INSERT INTO `event_view_logs` VALUES (480, 'EVEN003', '2025-11-23 11:34:05.524972');
INSERT INTO `event_view_logs` VALUES (481, 'EVEN003', '2025-11-23 11:34:05.879392');
INSERT INTO `event_view_logs` VALUES (482, 'EVEN003', '2025-11-23 11:50:54.818237');
INSERT INTO `event_view_logs` VALUES (483, 'EVEN003', '2025-11-23 11:50:56.149585');
INSERT INTO `event_view_logs` VALUES (484, 'EVEN003', '2025-11-23 12:12:52.792051');
INSERT INTO `event_view_logs` VALUES (485, 'EVEN003', '2025-11-23 12:12:53.872080');
INSERT INTO `event_view_logs` VALUES (486, 'EVEN003', '2025-11-23 12:12:54.425790');
INSERT INTO `event_view_logs` VALUES (487, 'EVEN003', '2025-11-23 12:12:56.320652');
INSERT INTO `event_view_logs` VALUES (488, 'EVEN003', '2025-11-23 12:12:56.578511');
INSERT INTO `event_view_logs` VALUES (489, 'EVEN003', '2025-11-23 12:12:56.674330');
INSERT INTO `event_view_logs` VALUES (490, 'EVEN003', '2025-11-23 12:13:12.023581');
INSERT INTO `event_view_logs` VALUES (491, 'EVEN003', '2025-11-23 12:13:12.090405');
INSERT INTO `event_view_logs` VALUES (492, 'EVEN003', '2025-11-23 12:35:25.452245');
INSERT INTO `event_view_logs` VALUES (493, 'EVEN003', '2025-11-23 12:35:25.583558');
INSERT INTO `event_view_logs` VALUES (494, 'EVEN003', '2025-11-23 12:36:00.267462');
INSERT INTO `event_view_logs` VALUES (495, 'EVEN003', '2025-11-23 12:36:00.444091');
INSERT INTO `event_view_logs` VALUES (496, 'EVEN003', '2025-11-23 13:21:28.786089');
INSERT INTO `event_view_logs` VALUES (497, 'EVEN003', '2025-11-23 13:21:29.664743');
INSERT INTO `event_view_logs` VALUES (498, 'EVEN003', '2025-11-23 13:42:39.352912');
INSERT INTO `event_view_logs` VALUES (499, 'EVEN003', '2025-11-23 13:42:40.147902');
INSERT INTO `event_view_logs` VALUES (500, 'EVEN003', '2025-11-23 13:43:18.889263');
INSERT INTO `event_view_logs` VALUES (501, 'EVEN003', '2025-11-23 13:43:19.009536');
INSERT INTO `event_view_logs` VALUES (502, 'EVEN003', '2025-11-23 16:15:26.133496');
INSERT INTO `event_view_logs` VALUES (503, 'EVEN003', '2025-11-23 16:15:26.170967');
INSERT INTO `event_view_logs` VALUES (504, 'EVEN003', '2025-11-23 16:30:26.226554');
INSERT INTO `event_view_logs` VALUES (505, 'EVEN003', '2025-11-23 16:30:26.245186');
INSERT INTO `event_view_logs` VALUES (506, 'EVEN003', '2025-11-23 16:30:26.267115');
INSERT INTO `event_view_logs` VALUES (507, 'EVEN003', '2025-11-23 16:30:26.286161');
INSERT INTO `event_view_logs` VALUES (508, 'EVEN003', '2025-11-23 16:30:38.108184');
INSERT INTO `event_view_logs` VALUES (509, 'EVEN004', '2025-11-23 16:45:24.046814');
INSERT INTO `event_view_logs` VALUES (510, 'EVEN004', '2025-11-23 16:45:24.092668');
INSERT INTO `event_view_logs` VALUES (511, 'EVEN003', '2025-11-23 16:45:59.698381');
INSERT INTO `event_view_logs` VALUES (512, 'EVEN004', '2025-11-23 16:45:59.698381');
INSERT INTO `event_view_logs` VALUES (513, 'EVEN003', '2025-11-23 16:45:59.721637');
INSERT INTO `event_view_logs` VALUES (514, 'EVEN004', '2025-11-23 16:45:59.721637');
INSERT INTO `event_view_logs` VALUES (515, 'EVEN003', '2025-11-23 16:45:59.744017');
INSERT INTO `event_view_logs` VALUES (516, 'EVEN004', '2025-11-23 16:45:59.744017');
INSERT INTO `event_view_logs` VALUES (517, 'EVEN003', '2025-11-23 16:45:59.774285');
INSERT INTO `event_view_logs` VALUES (518, 'EVEN004', '2025-11-23 16:45:59.774285');
INSERT INTO `event_view_logs` VALUES (519, 'EVEN004', '2025-11-23 16:45:59.791393');
INSERT INTO `event_view_logs` VALUES (520, 'EVEN004', '2025-11-23 16:45:59.810891');
INSERT INTO `event_view_logs` VALUES (521, 'EVEN004', '2025-11-23 16:47:22.789656');
INSERT INTO `event_view_logs` VALUES (522, 'EVEN004', '2025-11-23 16:47:22.806427');
INSERT INTO `event_view_logs` VALUES (523, 'EVEN004', '2025-11-23 16:48:12.320760');
INSERT INTO `event_view_logs` VALUES (524, 'EVEN003', '2025-11-23 16:48:12.320760');
INSERT INTO `event_view_logs` VALUES (525, 'EVEN004', '2025-11-23 16:48:12.339135');
INSERT INTO `event_view_logs` VALUES (526, 'EVEN003', '2025-11-23 16:48:12.342719');
INSERT INTO `event_view_logs` VALUES (527, 'EVEN004', '2025-11-23 16:48:12.359170');
INSERT INTO `event_view_logs` VALUES (528, 'EVEN003', '2025-11-23 16:48:12.363954');
INSERT INTO `event_view_logs` VALUES (529, 'EVEN004', '2025-11-23 16:48:12.378193');
INSERT INTO `event_view_logs` VALUES (530, 'EVEN003', '2025-11-23 16:48:12.389337');
INSERT INTO `event_view_logs` VALUES (531, 'EVEN004', '2025-11-23 16:48:12.411611');
INSERT INTO `event_view_logs` VALUES (532, 'EVEN004', '2025-11-23 16:48:12.428775');
INSERT INTO `event_view_logs` VALUES (533, 'EVEN004', '2025-11-23 16:48:12.442448');
INSERT INTO `event_view_logs` VALUES (534, 'EVEN004', '2025-11-23 16:48:12.458628');
INSERT INTO `event_view_logs` VALUES (535, 'EVEN004', '2025-11-23 16:48:12.475949');
INSERT INTO `event_view_logs` VALUES (536, 'EVEN004', '2025-11-23 16:48:12.490251');
INSERT INTO `event_view_logs` VALUES (537, 'EVEN004', '2025-11-23 16:51:13.532226');
INSERT INTO `event_view_logs` VALUES (538, 'EVEN004', '2025-11-23 16:51:13.548844');
INSERT INTO `event_view_logs` VALUES (539, 'EVEN003', '2025-11-23 16:52:20.371057');
INSERT INTO `event_view_logs` VALUES (540, 'EVEN004', '2025-11-23 16:52:20.371057');
INSERT INTO `event_view_logs` VALUES (541, 'EVEN004', '2025-11-23 16:52:20.385104');
INSERT INTO `event_view_logs` VALUES (542, 'EVEN003', '2025-11-23 16:52:20.385632');
INSERT INTO `event_view_logs` VALUES (543, 'EVEN004', '2025-11-23 16:52:20.401865');
INSERT INTO `event_view_logs` VALUES (544, 'EVEN003', '2025-11-23 16:52:20.413008');
INSERT INTO `event_view_logs` VALUES (545, 'EVEN004', '2025-11-23 16:52:20.422376');
INSERT INTO `event_view_logs` VALUES (546, 'EVEN003', '2025-11-23 16:52:20.431228');
INSERT INTO `event_view_logs` VALUES (547, 'EVEN004', '2025-11-23 16:52:20.442205');
INSERT INTO `event_view_logs` VALUES (548, 'EVEN004', '2025-11-23 16:52:20.458752');
INSERT INTO `event_view_logs` VALUES (549, 'EVEN004', '2025-11-23 16:52:20.470110');
INSERT INTO `event_view_logs` VALUES (550, 'EVEN004', '2025-11-23 16:52:20.486022');
INSERT INTO `event_view_logs` VALUES (551, 'EVEN004', '2025-11-23 16:52:20.500932');
INSERT INTO `event_view_logs` VALUES (552, 'EVEN004', '2025-11-23 16:52:20.515837');
INSERT INTO `event_view_logs` VALUES (553, 'EVEN004', '2025-11-23 16:52:20.535062');
INSERT INTO `event_view_logs` VALUES (554, 'EVEN004', '2025-11-23 16:52:20.553136');
INSERT INTO `event_view_logs` VALUES (555, 'EVEN004', '2025-11-23 16:52:20.569923');
INSERT INTO `event_view_logs` VALUES (556, 'EVEN004', '2025-11-23 16:52:20.591921');
INSERT INTO `event_view_logs` VALUES (557, 'EVEN004', '2025-11-23 16:54:51.362639');
INSERT INTO `event_view_logs` VALUES (558, 'EVEN004', '2025-11-23 16:54:51.378012');
INSERT INTO `event_view_logs` VALUES (559, 'EVEN003', '2025-11-23 16:55:28.374065');
INSERT INTO `event_view_logs` VALUES (560, 'EVEN004', '2025-11-23 16:55:28.374065');
INSERT INTO `event_view_logs` VALUES (561, 'EVEN003', '2025-11-23 16:55:28.388252');
INSERT INTO `event_view_logs` VALUES (562, 'EVEN004', '2025-11-23 16:55:28.389305');
INSERT INTO `event_view_logs` VALUES (563, 'EVEN004', '2025-11-23 16:55:28.403490');
INSERT INTO `event_view_logs` VALUES (564, 'EVEN003', '2025-11-23 16:55:28.408167');
INSERT INTO `event_view_logs` VALUES (565, 'EVEN004', '2025-11-23 16:55:28.421585');
INSERT INTO `event_view_logs` VALUES (566, 'EVEN003', '2025-11-23 16:55:28.425215');
INSERT INTO `event_view_logs` VALUES (567, 'EVEN004', '2025-11-23 16:55:28.436921');
INSERT INTO `event_view_logs` VALUES (568, 'EVEN004', '2025-11-23 16:55:28.450774');
INSERT INTO `event_view_logs` VALUES (569, 'EVEN004', '2025-11-23 16:55:28.465021');
INSERT INTO `event_view_logs` VALUES (570, 'EVEN004', '2025-11-23 16:55:28.478608');
INSERT INTO `event_view_logs` VALUES (571, 'EVEN004', '2025-11-23 16:55:28.491346');
INSERT INTO `event_view_logs` VALUES (572, 'EVEN004', '2025-11-23 16:55:28.511591');
INSERT INTO `event_view_logs` VALUES (573, 'EVEN004', '2025-11-23 16:55:28.530696');
INSERT INTO `event_view_logs` VALUES (574, 'EVEN004', '2025-11-23 16:55:28.550877');
INSERT INTO `event_view_logs` VALUES (575, 'EVEN004', '2025-11-23 16:55:28.568126');
INSERT INTO `event_view_logs` VALUES (576, 'EVEN004', '2025-11-23 16:55:28.582264');
INSERT INTO `event_view_logs` VALUES (577, 'EVEN004', '2025-11-23 17:06:29.339163');
INSERT INTO `event_view_logs` VALUES (578, 'EVEN004', '2025-11-23 17:06:29.355385');
INSERT INTO `event_view_logs` VALUES (579, 'EVEN004', '2025-11-23 17:07:05.942468');
INSERT INTO `event_view_logs` VALUES (580, 'EVEN003', '2025-11-23 17:07:05.942468');
INSERT INTO `event_view_logs` VALUES (581, 'EVEN004', '2025-11-23 17:07:05.957450');
INSERT INTO `event_view_logs` VALUES (582, 'EVEN004', '2025-11-23 17:07:05.972303');
INSERT INTO `event_view_logs` VALUES (583, 'EVEN004', '2025-11-23 17:07:05.985503');
INSERT INTO `event_view_logs` VALUES (584, 'EVEN003', '2025-11-23 17:07:05.989209');
INSERT INTO `event_view_logs` VALUES (585, 'EVEN004', '2025-11-23 17:07:05.998604');
INSERT INTO `event_view_logs` VALUES (586, 'EVEN004', '2025-11-23 17:07:06.012743');
INSERT INTO `event_view_logs` VALUES (587, 'EVEN004', '2025-11-23 17:07:06.024958');
INSERT INTO `event_view_logs` VALUES (588, 'EVEN004', '2025-11-23 17:07:06.041777');
INSERT INTO `event_view_logs` VALUES (589, 'EVEN004', '2025-11-23 17:07:06.057331');
INSERT INTO `event_view_logs` VALUES (590, 'EVEN004', '2025-11-23 17:07:06.073183');
INSERT INTO `event_view_logs` VALUES (591, 'EVEN004', '2025-11-23 17:07:06.084996');
INSERT INTO `event_view_logs` VALUES (592, 'EVEN004', '2025-11-23 17:07:06.096625');
INSERT INTO `event_view_logs` VALUES (593, 'EVEN004', '2025-11-23 17:07:06.108341');
INSERT INTO `event_view_logs` VALUES (594, 'EVEN004', '2025-11-23 17:07:06.122555');
INSERT INTO `event_view_logs` VALUES (595, 'EVEN004', '2025-11-23 17:07:06.138375');
INSERT INTO `event_view_logs` VALUES (596, 'EVEN004', '2025-11-23 17:07:06.154423');
INSERT INTO `event_view_logs` VALUES (597, 'EVEN004', '2025-11-23 17:07:06.167207');
INSERT INTO `event_view_logs` VALUES (598, 'EVEN004', '2025-11-23 17:07:06.179831');
INSERT INTO `event_view_logs` VALUES (599, 'EVEN004', '2025-11-23 17:12:22.356958');
INSERT INTO `event_view_logs` VALUES (600, 'EVEN004', '2025-11-23 17:12:22.376140');
INSERT INTO `event_view_logs` VALUES (601, 'EVEN004', '2025-11-23 17:12:35.391075');
INSERT INTO `event_view_logs` VALUES (602, 'EVEN004', '2025-11-23 17:12:35.409081');
INSERT INTO `event_view_logs` VALUES (603, 'EVEN004', '2025-11-23 17:13:06.094944');
INSERT INTO `event_view_logs` VALUES (604, 'EVEN003', '2025-11-23 17:13:06.097824');
INSERT INTO `event_view_logs` VALUES (605, 'EVEN004', '2025-11-23 17:13:06.116347');
INSERT INTO `event_view_logs` VALUES (606, 'EVEN004', '2025-11-23 17:13:06.132190');
INSERT INTO `event_view_logs` VALUES (607, 'EVEN004', '2025-11-23 17:13:06.148446');
INSERT INTO `event_view_logs` VALUES (608, 'EVEN003', '2025-11-23 17:13:06.152680');
INSERT INTO `event_view_logs` VALUES (609, 'EVEN004', '2025-11-23 17:13:06.162628');
INSERT INTO `event_view_logs` VALUES (610, 'EVEN004', '2025-11-23 17:13:06.183616');
INSERT INTO `event_view_logs` VALUES (611, 'EVEN004', '2025-11-23 17:13:06.197982');
INSERT INTO `event_view_logs` VALUES (612, 'EVEN004', '2025-11-23 17:13:06.213282');
INSERT INTO `event_view_logs` VALUES (613, 'EVEN004', '2025-11-23 17:13:06.227049');
INSERT INTO `event_view_logs` VALUES (614, 'EVEN004', '2025-11-23 17:13:06.238798');
INSERT INTO `event_view_logs` VALUES (615, 'EVEN004', '2025-11-23 17:13:06.250483');
INSERT INTO `event_view_logs` VALUES (616, 'EVEN004', '2025-11-23 17:13:06.263184');
INSERT INTO `event_view_logs` VALUES (617, 'EVEN004', '2025-11-23 17:13:06.275330');
INSERT INTO `event_view_logs` VALUES (618, 'EVEN004', '2025-11-23 17:13:06.291191');
INSERT INTO `event_view_logs` VALUES (619, 'EVEN004', '2025-11-23 17:13:06.312441');
INSERT INTO `event_view_logs` VALUES (620, 'EVEN004', '2025-11-23 17:13:06.327412');
INSERT INTO `event_view_logs` VALUES (621, 'EVEN004', '2025-11-23 17:13:06.340081');
INSERT INTO `event_view_logs` VALUES (622, 'EVEN004', '2025-11-23 17:13:06.351851');
INSERT INTO `event_view_logs` VALUES (623, 'EVEN003', '2025-11-23 17:16:13.265679');
INSERT INTO `event_view_logs` VALUES (624, 'EVEN003', '2025-11-23 17:16:13.280162');
INSERT INTO `event_view_logs` VALUES (625, 'EVEN004', '2025-11-23 17:16:26.618586');
INSERT INTO `event_view_logs` VALUES (626, 'EVEN004', '2025-11-23 17:16:26.634066');
INSERT INTO `event_view_logs` VALUES (627, 'EVEN004', '2025-11-23 17:16:57.478994');
INSERT INTO `event_view_logs` VALUES (628, 'EVEN003', '2025-11-23 17:16:57.479511');
INSERT INTO `event_view_logs` VALUES (629, 'EVEN004', '2025-11-23 17:16:57.492599');
INSERT INTO `event_view_logs` VALUES (630, 'EVEN004', '2025-11-23 17:16:57.511809');
INSERT INTO `event_view_logs` VALUES (631, 'EVEN004', '2025-11-23 17:16:57.526232');
INSERT INTO `event_view_logs` VALUES (632, 'EVEN003', '2025-11-23 17:16:57.528859');
INSERT INTO `event_view_logs` VALUES (633, 'EVEN004', '2025-11-23 17:16:57.540418');
INSERT INTO `event_view_logs` VALUES (634, 'EVEN004', '2025-11-23 17:16:57.557414');
INSERT INTO `event_view_logs` VALUES (635, 'EVEN004', '2025-11-23 17:16:57.569663');
INSERT INTO `event_view_logs` VALUES (636, 'EVEN004', '2025-11-23 17:16:57.581816');
INSERT INTO `event_view_logs` VALUES (637, 'EVEN004', '2025-11-23 17:16:57.595694');
INSERT INTO `event_view_logs` VALUES (638, 'EVEN004', '2025-11-23 17:16:57.607195');
INSERT INTO `event_view_logs` VALUES (639, 'EVEN004', '2025-11-23 17:16:57.618636');
INSERT INTO `event_view_logs` VALUES (640, 'EVEN004', '2025-11-23 17:16:57.631501');
INSERT INTO `event_view_logs` VALUES (641, 'EVEN004', '2025-11-23 17:16:57.644142');
INSERT INTO `event_view_logs` VALUES (642, 'EVEN004', '2025-11-23 17:16:57.658370');
INSERT INTO `event_view_logs` VALUES (643, 'EVEN004', '2025-11-23 17:16:57.671821');
INSERT INTO `event_view_logs` VALUES (644, 'EVEN004', '2025-11-23 17:16:57.685651');
INSERT INTO `event_view_logs` VALUES (645, 'EVEN004', '2025-11-23 17:16:57.699678');
INSERT INTO `event_view_logs` VALUES (646, 'EVEN004', '2025-11-23 17:16:57.715133');
INSERT INTO `event_view_logs` VALUES (647, 'EVEN004', '2025-11-23 17:21:44.628235');
INSERT INTO `event_view_logs` VALUES (648, 'EVEN004', '2025-11-23 17:21:44.642249');
INSERT INTO `event_view_logs` VALUES (649, 'EVEN004', '2025-11-23 17:22:13.412157');
INSERT INTO `event_view_logs` VALUES (650, 'EVEN003', '2025-11-23 17:22:13.413490');
INSERT INTO `event_view_logs` VALUES (651, 'EVEN004', '2025-11-23 17:22:13.426223');
INSERT INTO `event_view_logs` VALUES (652, 'EVEN004', '2025-11-23 17:22:13.439401');
INSERT INTO `event_view_logs` VALUES (653, 'EVEN003', '2025-11-23 17:22:13.453271');
INSERT INTO `event_view_logs` VALUES (654, 'EVEN004', '2025-11-23 17:22:13.453271');
INSERT INTO `event_view_logs` VALUES (655, 'EVEN004', '2025-11-23 17:22:13.464984');
INSERT INTO `event_view_logs` VALUES (656, 'EVEN004', '2025-11-23 17:22:13.476180');
INSERT INTO `event_view_logs` VALUES (657, 'EVEN004', '2025-11-23 17:22:13.487644');
INSERT INTO `event_view_logs` VALUES (658, 'EVEN004', '2025-11-23 17:22:13.498592');
INSERT INTO `event_view_logs` VALUES (659, 'EVEN004', '2025-11-23 17:22:13.509521');
INSERT INTO `event_view_logs` VALUES (660, 'EVEN004', '2025-11-23 17:22:13.519948');
INSERT INTO `event_view_logs` VALUES (661, 'EVEN004', '2025-11-23 17:22:13.528799');
INSERT INTO `event_view_logs` VALUES (662, 'EVEN004', '2025-11-23 17:22:13.542148');
INSERT INTO `event_view_logs` VALUES (663, 'EVEN004', '2025-11-23 17:22:13.555175');
INSERT INTO `event_view_logs` VALUES (664, 'EVEN004', '2025-11-23 17:22:13.568179');
INSERT INTO `event_view_logs` VALUES (665, 'EVEN004', '2025-11-23 17:22:13.579336');
INSERT INTO `event_view_logs` VALUES (666, 'EVEN004', '2025-11-23 17:22:13.590867');
INSERT INTO `event_view_logs` VALUES (667, 'EVEN004', '2025-11-23 17:22:13.602999');
INSERT INTO `event_view_logs` VALUES (668, 'EVEN004', '2025-11-23 17:22:13.613932');
INSERT INTO `event_view_logs` VALUES (669, 'EVEN004', '2025-11-23 17:22:27.913332');
INSERT INTO `event_view_logs` VALUES (670, 'EVEN001', '2025-11-23 17:25:08.973094');
INSERT INTO `event_view_logs` VALUES (671, 'EVEN001', '2025-11-23 17:25:08.987811');
INSERT INTO `event_view_logs` VALUES (672, 'EVEN003', '2025-11-23 17:25:13.381715');
INSERT INTO `event_view_logs` VALUES (673, 'EVEN003', '2025-11-23 17:25:13.394378');
INSERT INTO `event_view_logs` VALUES (674, 'EVEN004', '2025-11-23 17:25:43.847146');
INSERT INTO `event_view_logs` VALUES (675, 'EVEN003', '2025-11-23 17:25:43.847146');
INSERT INTO `event_view_logs` VALUES (676, 'EVEN003', '2025-11-23 17:25:43.861198');
INSERT INTO `event_view_logs` VALUES (677, 'EVEN004', '2025-11-23 17:25:43.861198');
INSERT INTO `event_view_logs` VALUES (678, 'EVEN003', '2025-11-23 17:25:43.875925');
INSERT INTO `event_view_logs` VALUES (679, 'EVEN004', '2025-11-23 17:25:43.876447');
INSERT INTO `event_view_logs` VALUES (680, 'EVEN004', '2025-11-23 17:25:43.902358');
INSERT INTO `event_view_logs` VALUES (681, 'EVEN003', '2025-11-23 17:25:43.902358');
INSERT INTO `event_view_logs` VALUES (682, 'EVEN004', '2025-11-23 17:25:43.921728');
INSERT INTO `event_view_logs` VALUES (683, 'EVEN004', '2025-11-23 17:25:43.936797');
INSERT INTO `event_view_logs` VALUES (684, 'EVEN004', '2025-11-23 17:25:43.951728');
INSERT INTO `event_view_logs` VALUES (685, 'EVEN004', '2025-11-23 17:25:43.966454');
INSERT INTO `event_view_logs` VALUES (686, 'EVEN004', '2025-11-23 17:25:43.979884');
INSERT INTO `event_view_logs` VALUES (687, 'EVEN004', '2025-11-23 17:25:43.993167');
INSERT INTO `event_view_logs` VALUES (688, 'EVEN004', '2025-11-23 17:25:44.011155');
INSERT INTO `event_view_logs` VALUES (689, 'EVEN004', '2025-11-23 17:25:44.036339');
INSERT INTO `event_view_logs` VALUES (690, 'EVEN004', '2025-11-23 17:25:44.056125');
INSERT INTO `event_view_logs` VALUES (691, 'EVEN004', '2025-11-23 17:25:44.070082');
INSERT INTO `event_view_logs` VALUES (692, 'EVEN004', '2025-11-23 17:25:44.082252');
INSERT INTO `event_view_logs` VALUES (693, 'EVEN004', '2025-11-23 17:25:44.094434');
INSERT INTO `event_view_logs` VALUES (694, 'EVEN004', '2025-11-23 17:27:55.784587');
INSERT INTO `event_view_logs` VALUES (695, 'EVEN004', '2025-11-23 17:27:55.798339');
INSERT INTO `event_view_logs` VALUES (696, 'EVEN004', '2025-11-23 17:28:01.519412');
INSERT INTO `event_view_logs` VALUES (697, 'EVEN004', '2025-11-23 17:28:01.531383');
INSERT INTO `event_view_logs` VALUES (698, 'EVEN004', '2025-11-23 17:28:06.123170');
INSERT INTO `event_view_logs` VALUES (699, 'EVEN004', '2025-11-23 17:28:06.135168');
INSERT INTO `event_view_logs` VALUES (700, 'EVEN004', '2025-11-23 17:28:10.419600');
INSERT INTO `event_view_logs` VALUES (701, 'EVEN004', '2025-11-23 17:28:10.431354');
INSERT INTO `event_view_logs` VALUES (702, 'EVEN003', '2025-11-23 17:28:14.440067');
INSERT INTO `event_view_logs` VALUES (703, 'EVEN003', '2025-11-23 17:28:14.451293');
INSERT INTO `event_view_logs` VALUES (704, 'EVEN003', '2025-11-23 17:28:18.277023');
INSERT INTO `event_view_logs` VALUES (705, 'EVEN003', '2025-11-23 17:28:18.290298');
INSERT INTO `event_view_logs` VALUES (706, 'EVEN004', '2025-11-23 17:28:47.425248');
INSERT INTO `event_view_logs` VALUES (707, 'EVEN003', '2025-11-23 17:28:47.425248');
INSERT INTO `event_view_logs` VALUES (708, 'EVEN003', '2025-11-23 17:28:47.439954');
INSERT INTO `event_view_logs` VALUES (709, 'EVEN004', '2025-11-23 17:28:47.440459');
INSERT INTO `event_view_logs` VALUES (710, 'EVEN004', '2025-11-23 17:28:47.455067');
INSERT INTO `event_view_logs` VALUES (711, 'EVEN003', '2025-11-23 17:28:47.455067');
INSERT INTO `event_view_logs` VALUES (712, 'EVEN003', '2025-11-23 17:28:47.470752');
INSERT INTO `event_view_logs` VALUES (713, 'EVEN004', '2025-11-23 17:28:47.470752');
INSERT INTO `event_view_logs` VALUES (714, 'EVEN004', '2025-11-23 17:28:47.483627');
INSERT INTO `event_view_logs` VALUES (715, 'EVEN003', '2025-11-23 17:28:47.483627');
INSERT INTO `event_view_logs` VALUES (716, 'EVEN003', '2025-11-23 17:28:47.498779');
INSERT INTO `event_view_logs` VALUES (717, 'EVEN004', '2025-11-23 17:28:47.498779');
INSERT INTO `event_view_logs` VALUES (718, 'EVEN004', '2025-11-23 17:28:47.510911');
INSERT INTO `event_view_logs` VALUES (719, 'EVEN004', '2025-11-23 17:28:47.521989');
INSERT INTO `event_view_logs` VALUES (720, 'EVEN004', '2025-11-23 17:28:47.534318');
INSERT INTO `event_view_logs` VALUES (721, 'EVEN004', '2025-11-23 17:28:47.546648');
INSERT INTO `event_view_logs` VALUES (722, 'EVEN004', '2025-11-23 17:28:47.557752');
INSERT INTO `event_view_logs` VALUES (723, 'EVEN004', '2025-11-23 17:28:47.570451');
INSERT INTO `event_view_logs` VALUES (724, 'EVEN004', '2025-11-23 17:28:47.587437');
INSERT INTO `event_view_logs` VALUES (725, 'EVEN004', '2025-11-23 17:28:47.605983');
INSERT INTO `event_view_logs` VALUES (726, 'EVEN003', '2025-11-23 17:34:34.312762');
INSERT INTO `event_view_logs` VALUES (727, 'EVEN003', '2025-11-23 17:34:34.327589');
INSERT INTO `event_view_logs` VALUES (728, 'EVEN003', '2025-11-23 17:34:38.627626');
INSERT INTO `event_view_logs` VALUES (729, 'EVEN003', '2025-11-23 17:34:38.645855');
INSERT INTO `event_view_logs` VALUES (730, 'EVEN004', '2025-11-23 17:35:04.451463');
INSERT INTO `event_view_logs` VALUES (731, 'EVEN003', '2025-11-23 17:35:04.452635');
INSERT INTO `event_view_logs` VALUES (732, 'EVEN004', '2025-11-23 17:35:04.466499');
INSERT INTO `event_view_logs` VALUES (733, 'EVEN003', '2025-11-23 17:35:04.467602');
INSERT INTO `event_view_logs` VALUES (734, 'EVEN003', '2025-11-23 17:35:04.481043');
INSERT INTO `event_view_logs` VALUES (735, 'EVEN004', '2025-11-23 17:35:04.481043');
INSERT INTO `event_view_logs` VALUES (736, 'EVEN004', '2025-11-23 17:35:04.494662');
INSERT INTO `event_view_logs` VALUES (737, 'EVEN003', '2025-11-23 17:35:04.507266');
INSERT INTO `event_view_logs` VALUES (738, 'EVEN004', '2025-11-23 17:35:04.509759');
INSERT INTO `event_view_logs` VALUES (739, 'EVEN003', '2025-11-23 17:35:04.519531');
INSERT INTO `event_view_logs` VALUES (740, 'EVEN004', '2025-11-23 17:35:04.521097');
INSERT INTO `event_view_logs` VALUES (741, 'EVEN003', '2025-11-23 17:35:04.532076');
INSERT INTO `event_view_logs` VALUES (742, 'EVEN004', '2025-11-23 17:35:04.532076');
INSERT INTO `event_view_logs` VALUES (743, 'EVEN004', '2025-11-23 17:35:04.544657');
INSERT INTO `event_view_logs` VALUES (744, 'EVEN004', '2025-11-23 17:35:04.555189');
INSERT INTO `event_view_logs` VALUES (745, 'EVEN004', '2025-11-23 17:35:04.565517');
INSERT INTO `event_view_logs` VALUES (746, 'EVEN004', '2025-11-23 17:35:04.576654');
INSERT INTO `event_view_logs` VALUES (747, 'EVEN004', '2025-11-23 17:35:04.587850');
INSERT INTO `event_view_logs` VALUES (748, 'EVEN004', '2025-11-23 17:35:04.599377');
INSERT INTO `event_view_logs` VALUES (749, 'EVEN004', '2025-11-23 17:35:04.612028');
INSERT INTO `event_view_logs` VALUES (750, 'EVEN004', '2025-11-23 17:42:59.531725');
INSERT INTO `event_view_logs` VALUES (751, 'EVEN004', '2025-11-23 17:42:59.545382');
INSERT INTO `event_view_logs` VALUES (752, 'EVEN003', '2025-11-23 17:43:04.058815');
INSERT INTO `event_view_logs` VALUES (753, 'EVEN003', '2025-11-23 17:43:04.072751');
INSERT INTO `event_view_logs` VALUES (754, 'EVEN004', '2025-11-23 17:43:43.509701');
INSERT INTO `event_view_logs` VALUES (755, 'EVEN003', '2025-11-23 17:43:43.509701');
INSERT INTO `event_view_logs` VALUES (756, 'EVEN004', '2025-11-23 17:43:43.525295');
INSERT INTO `event_view_logs` VALUES (757, 'EVEN003', '2025-11-23 17:43:43.526514');
INSERT INTO `event_view_logs` VALUES (758, 'EVEN003', '2025-11-23 17:43:43.545146');
INSERT INTO `event_view_logs` VALUES (759, 'EVEN004', '2025-11-23 17:43:43.545146');
INSERT INTO `event_view_logs` VALUES (760, 'EVEN004', '2025-11-23 17:43:43.563117');
INSERT INTO `event_view_logs` VALUES (761, 'EVEN003', '2025-11-23 17:43:43.563117');
INSERT INTO `event_view_logs` VALUES (762, 'EVEN004', '2025-11-23 17:43:43.581068');
INSERT INTO `event_view_logs` VALUES (763, 'EVEN003', '2025-11-23 17:43:43.581068');
INSERT INTO `event_view_logs` VALUES (764, 'EVEN004', '2025-11-23 17:43:43.596528');
INSERT INTO `event_view_logs` VALUES (765, 'EVEN003', '2025-11-23 17:43:43.596528');
INSERT INTO `event_view_logs` VALUES (766, 'EVEN004', '2025-11-23 17:43:43.614060');
INSERT INTO `event_view_logs` VALUES (767, 'EVEN003', '2025-11-23 17:43:43.614060');
INSERT INTO `event_view_logs` VALUES (768, 'EVEN004', '2025-11-23 17:43:43.630643');
INSERT INTO `event_view_logs` VALUES (769, 'EVEN003', '2025-11-23 17:43:43.630643');
INSERT INTO `event_view_logs` VALUES (770, 'EVEN003', '2025-11-23 17:43:43.644324');
INSERT INTO `event_view_logs` VALUES (771, 'EVEN004', '2025-11-23 17:43:43.644324');
INSERT INTO `event_view_logs` VALUES (772, 'EVEN004', '2025-11-23 17:43:43.660383');
INSERT INTO `event_view_logs` VALUES (773, 'EVEN003', '2025-11-23 17:43:43.660383');
INSERT INTO `event_view_logs` VALUES (774, 'EVEN003', '2025-11-23 17:43:53.164230');
INSERT INTO `event_view_logs` VALUES (775, 'EVEN004', '2025-11-23 17:43:53.164230');
INSERT INTO `event_view_logs` VALUES (776, 'EVEN003', '2025-11-23 17:43:53.180312');
INSERT INTO `event_view_logs` VALUES (777, 'EVEN004', '2025-11-23 17:43:53.181360');
INSERT INTO `event_view_logs` VALUES (778, 'EVEN003', '2025-11-23 17:43:53.199558');
INSERT INTO `event_view_logs` VALUES (779, 'EVEN004', '2025-11-23 17:43:53.199558');
INSERT INTO `event_view_logs` VALUES (780, 'EVEN003', '2025-11-23 17:43:53.226184');
INSERT INTO `event_view_logs` VALUES (781, 'EVEN004', '2025-11-23 17:43:53.226184');
INSERT INTO `event_view_logs` VALUES (782, 'EVEN004', '2025-11-23 17:43:53.262686');
INSERT INTO `event_view_logs` VALUES (783, 'EVEN003', '2025-11-23 17:43:53.263747');
INSERT INTO `event_view_logs` VALUES (784, 'EVEN004', '2025-11-23 17:43:53.946904');
INSERT INTO `event_view_logs` VALUES (785, 'EVEN003', '2025-11-23 17:43:53.946904');
INSERT INTO `event_view_logs` VALUES (786, 'EVEN003', '2025-11-23 17:43:53.966482');
INSERT INTO `event_view_logs` VALUES (787, 'EVEN004', '2025-11-23 17:43:53.967006');
INSERT INTO `event_view_logs` VALUES (788, 'EVEN003', '2025-11-23 17:43:53.982925');
INSERT INTO `event_view_logs` VALUES (789, 'EVEN004', '2025-11-23 17:43:53.984491');
INSERT INTO `event_view_logs` VALUES (790, 'EVEN003', '2025-11-23 17:43:54.000393');
INSERT INTO `event_view_logs` VALUES (791, 'EVEN004', '2025-11-23 17:43:54.000393');
INSERT INTO `event_view_logs` VALUES (792, 'EVEN003', '2025-11-23 17:43:54.018998');
INSERT INTO `event_view_logs` VALUES (793, 'EVEN003', '2025-11-23 17:43:54.052140');
INSERT INTO `event_view_logs` VALUES (794, 'EVEN003', '2025-11-23 17:43:54.506729');
INSERT INTO `event_view_logs` VALUES (795, 'EVEN004', '2025-11-23 17:43:54.506729');
INSERT INTO `event_view_logs` VALUES (796, 'EVEN004', '2025-11-23 17:43:54.522839');
INSERT INTO `event_view_logs` VALUES (797, 'EVEN003', '2025-11-23 17:43:54.522839');
INSERT INTO `event_view_logs` VALUES (798, 'EVEN003', '2025-11-23 17:43:54.536146');
INSERT INTO `event_view_logs` VALUES (799, 'EVEN004', '2025-11-23 17:43:54.536146');
INSERT INTO `event_view_logs` VALUES (800, 'EVEN004', '2025-11-23 17:43:54.549761');
INSERT INTO `event_view_logs` VALUES (801, 'EVEN004', '2025-11-23 17:43:54.568698');

-- ----------------------------
-- Table structure for events
-- ----------------------------
DROP TABLE IF EXISTS `events`;
CREATE TABLE `events`  (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `cancellation_reason` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `category_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `confirmation_message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  `created_at` datetime(6) NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  `main_image_url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `organizer_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `published_at` datetime(6) NULL DEFAULT NULL,
  `status` enum('DRAFT','PENDING_REVIEW','REJECTED','PUBLISHED','CANCELLED','COMPLETED','POSTPONED') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `updated_at` datetime(6) NULL DEFAULT NULL,
  `venue_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `is_featured` bit(1) NOT NULL,
  `last_session_end` datetime(6) NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  INDEX `idx_category_id`(`category_id` ASC) USING BTREE,
  INDEX `idx_last_session_end`(`last_session_end` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of events
-- ----------------------------
INSERT INTO `events` VALUES ('EVEN001', NULL, 'CATE001', 'Cảm ơn bạn đã đăng ký sự kiện!', '2025-11-12 20:27:22.842463', 'Anh trai say HiAnh trai say HiAnh trai say HiAnh trai say HiAnh trai say Hi', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526861/62d6153ff2bb4ebcbce7ade154e2535e_qoxolh.png', 'ORGA001', '2025-11-12 21:07:26.100440', 'PUBLISHED', 'Anh trai say Hi', '2025-11-12 21:07:26.100440', 'VENU001', b'0', '2025-11-24 23:12:00.000000');
INSERT INTO `events` VALUES ('EVEN002', NULL, 'CATE001', 'Cảm ơn bạn đã đăng ký sự kiện!', '2025-11-14 23:06:06.794979', 'Anh trai say barAnh trai say barAnh trai say barAnh trai say barAnh trai say barAnh trai say bar', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526861/62d6153ff2bb4ebcbce7ade154e2535e_qoxolh.png', 'ORGA002', '2025-11-14 23:07:47.076814', 'PUBLISHED', 'Anh trai say bar', '2025-11-14 23:07:47.077335', 'VENU001', b'0', '2025-11-23 23:12:00.000000');
INSERT INTO `events` VALUES ('EVEN003', NULL, 'CATE003', 'Cảm ơn bạn đã đăng ký Tech Summit 2025!', '2025-11-17 11:00:00.000000', 'Hội thảo Công nghệ lớn nhất năm 2025, quy tụ các chuyên gia hàng đầu về AI và Blockchain.', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526865/1041dac080494805917999f1557246fa_mcdnqc.jpg', 'ORGA003', '2025-11-17 11:05:00.000000', 'PUBLISHED', 'Tech Summit 2025', '2025-11-17 11:05:00.000000', 'VENU002', b'1', '2025-12-15 17:00:00.000000');
INSERT INTO `events` VALUES ('EVEN004', NULL, 'CATE010', 'Vé của bạn đã được xác nhận. Hẹn gặp tại Zalo Dev Day!', '2025-11-17 11:10:00.000000', 'Ngày hội Lập trình viên Zalo, chia sẻ về các công nghệ mới nhất từ VNG và Zalo AI.', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526865/1041dac080494805917999f1557246fa_mcdnqc.jpg', 'ORGA004', '2025-11-17 11:15:00.000000', 'PUBLISHED', 'Zalo Dev Day 2025', '2025-11-17 11:15:00.000000', 'VENU005', b'1', '2025-12-10 18:00:00.000000');
INSERT INTO `events` VALUES ('EVEN005', NULL, 'CATE003', 'Chúc bạn có trải nghiệm ẩm thực vui vẻ!', '2025-11-17 11:20:00.000000', 'Lễ hội Ẩm thực 3 miền Bắc - Trung - Nam, hơn 100 gian hàng đặc sản.', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1762854878/ticketify/events/xpj2q2nyjfbqndahwbuj.jpg', 'ORGA007', NULL, 'DRAFT', 'Lễ hội Ẩm thực 3 miền', '2025-11-17 11:20:00.000000', 'VENU010', b'0', NULL);
INSERT INTO `events` VALUES ('EVEN006', NULL, 'CATE002', 'Xác nhận tham gia triển lãm thành công.', '2025-11-17 11:30:00.000000', 'Triển lãm Nghệ thuật Đương đại \"Giao thoa\", trưng bày tác phẩm của các nghệ sĩ trẻ.', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1762854878/ticketify/events/xpj2q2nyjfbqndahwbuj.jpg', 'ORGA006', NULL, 'PENDING_REVIEW', 'Triển lãm \"Giao thoa\"', '2025-11-17 11:30:00.000000', 'VENU007', b'0', NULL);
INSERT INTO `events` VALUES ('EVEN007', NULL, 'CATE002', 'Bạn đã đăng ký workshop thành công.', '2025-11-17 11:40:00.000000', 'Workshop \"Digital Marketing 101\" dành cho sinh viên và người mới bắt đầu.', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526864/388ac7535361417d8a05985f6e710c4a_fdouao.jpg', 'ORGA009', '2025-11-18 09:00:00.000000', 'PUBLISHED', 'Workshop Digital Marketing 101', '2025-11-18 09:00:00.000000', 'VENU009', b'0', '2025-11-25 12:00:00.000000');
INSERT INTO `events` VALUES ('EVEN008', NULL, 'CATE012', 'Cảm ơn bạn đã chung tay vì nụ cười trẻ thơ!', '2025-11-17 11:50:00.000000', 'Giải chạy Gây quỹ Từ thiện \"Run for Smiles\", toàn bộ lợi nhuận sẽ được quyên góp cho Operation Smile.', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1762854878/ticketify/events/xpj2q2nyjfbqndahwbuj.jpg', 'ORGA010', '2025-10-01 10:00:00.000000', 'COMPLETED', 'Giải chạy \"Run for Smiles 2025\"', '2025-11-05 17:00:00.000000', 'VENU003', b'0', '2025-11-05 10:00:00.000000');
INSERT INTO `events` VALUES ('EVEN009', 'Do điều kiện thời tiết không đảm bảo an toàn.', 'CATE013', 'Sự kiện đã bị hủy. Chúng tôi sẽ hoàn tiền vé trong 7 ngày làm việc.', '2025-11-17 12:00:00.000000', 'Lễ hội Pháo hoa Quốc tế Đà Nẵng 2025 - Đội chủ nhà Việt Nam và Pháp.', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526873/danang_fireworks_yod9oj.jpg', 'ORGA011', '2025-05-01 12:00:00.000000', 'CANCELLED', 'Lễ hội Pháo hoa Đà Nẵng (DIFF 2025)', '2025-06-29 15:00:00.000000', 'VENU008', b'1', NULL);
INSERT INTO `events` VALUES ('EVEN010', NULL, 'CATE003', 'Xác nhận đặt vé họp báo phim \"Mắt Biếc 2\".', '2025-11-17 12:10:00.000000', 'Họp báo ra mắt phim \"Mắt Biếc 2\" cùng dàn diễn viên và đạo diễn Victor Vũ.', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526872/danang_cancelled_te8rrk.jpg', 'ORGA005', '2025-11-17 13:00:00.000000', 'PUBLISHED', 'Họp báo ra mắt Phim \"Mắt Biếc 2\"', '2025-11-17 13:00:00.000000', 'VENU011', b'0', '2025-12-01 21:00:00.000000');
INSERT INTO `events` VALUES ('EVEN011', NULL, 'CATE002', 'Vé vào cổng The New District. Check-in tại quầy.', '2025-11-17 12:20:00.000000', 'Chợ phiên thời trang Local Brand lớn nhất Sài Gòn. Đợt này tổ chức tại Nhà thi đấu Phú Thọ.', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526872/danang_cancelled_te8rrk.jpg', 'ORGA012', '2025-11-17 14:00:00.000000', 'PUBLISHED', 'The New District - Winter Market', '2025-11-17 14:00:00.000000', 'VENU003', b'0', '2025-12-07 21:00:00.000000');
INSERT INTO `events` VALUES ('EVEN012', NULL, 'CATE012', 'Cảm ơn tấm lòng vàng của bạn.', '2025-11-17 12:30:00.000000', 'Đêm Gala Gây quỹ \"Trao nụ cười, Nhận yêu thương\" tại khách sạn Metropole Hà Nội.', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763526864/388ac7535361417d8a05985f6e710c4a_fdouao.jpg', 'ORGA010', '2025-11-18 10:00:00.000000', 'PUBLISHED', 'Gala Gây quỹ \"Trao nụ cười\"', '2025-11-18 10:00:00.000000', 'VENU006', b'0', '2025-12-20 22:00:00.000000');
INSERT INTO `events` VALUES ('EVEN013', NULL, 'CATE001', 'Cảm ơn bạn đã đăng ký sự kiện!', '2025-11-19 22:54:26.394941', 'Cô đơn mới được tham gia', 'https://res.cloudinary.com/dx9ce7uam/image/upload/v1763567616/ticketify/events/fnkmp3upppjidjgdodv9.jpg', 'ORGA003', NULL, 'PENDING_REVIEW', 'Sự kiện cho người cô đơn', '2025-11-19 22:57:58.531025', 'VENU008', b'0', '2025-11-27 12:00:00.000000');

-- ----------------------------
-- Table structure for organizers
-- ----------------------------
DROP TABLE IF EXISTS `organizers`;
CREATE TABLE `organizers`  (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `bank_account_holder` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `bank_account_number` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `bank_branch` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `bank_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `contact_email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `contact_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `organizer_description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  `organizer_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `updated_at` datetime(6) NULL DEFAULT NULL,
  `user_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of organizers
-- ----------------------------
INSERT INTO `organizers` VALUES ('ORGA001', NULL, NULL, NULL, NULL, 'dhoang1234sp@gmail.com', '0854975357', '2025-11-10 09:30:29.028616', 'manchester city là số 1', 'VieON', NULL, '0f23187e-d9e2-43cb-837a-e1917d3a4f5f');
INSERT INTO `organizers` VALUES ('ORGA002', NULL, NULL, NULL, NULL, 'dhoang1234sp@gmail.com', '0854975357', '2025-11-14 23:05:47.952880', 'VieONVieONVieON', 'VieON', NULL, '9677786f-0dba-4ef3-9687-898f2b77a927');
INSERT INTO `organizers` VALUES ('ORGA003', 'NGUYEN VAN A', '123456789', 'Chi nhánh TP.HCM', 'Vietcombank', 'fpt@fpt.com.vn', '02873007777', '2025-11-17 10:10:00.000000', 'Tập đoàn FPT', 'FPT Corporation', NULL, '263fbad7-85fe-44f5-aa86-edc1d40bfa3a');
INSERT INTO `organizers` VALUES ('ORGA004', 'TRAN THI B', '987654321', 'Chi nhánh Hà Nội', 'Techcombank', 'vng@vng.com.vn', '02473008888', '2025-11-17 10:11:00.000000', 'Công ty VNG', 'VNG Corporation', NULL, '263fbad7-85fe-44f5-aa86-edc1d40bfa3a');
INSERT INTO `organizers` VALUES ('ORGA005', 'LE VAN C', '111222333', 'Chi nhánh Đà Nẵng', 'ACB', 'bhd@bhdstar.vn', '02363556888', '2025-11-17 10:12:00.000000', 'BHD Star Cineplex', 'BHD Star', NULL, '263fbad7-85fe-44f5-aa86-edc1d40bfa3a');
INSERT INTO `organizers` VALUES ('ORGA006', 'PHAM THI D', '444555666', 'Chi nhánh Cần Thơ', 'Sacombank', 'hanoi.events@gmail.com', '0901234567', '2025-11-17 10:13:00.000000', 'Chuyên tổ chức sự kiện tại Hà Nội', 'Hanoi Event Planners', NULL, '263fbad7-85fe-44f5-aa86-edc1d40bfa3a');
INSERT INTO `organizers` VALUES ('ORGA007', 'VO VAN E', '777888999', 'Chi nhánh Hải Phòng', 'Vietinbank', 'saigonfood@gmail.com', '0912345678', '2025-11-17 10:14:00.000000', 'Lễ hội ẩm thực Sài Gòn', 'Saigon Food Fest', NULL, 'user-uuid-005');
INSERT INTO `organizers` VALUES ('ORGA008', 'DO THI F', '101010101', 'Chi nhánh Bình Dương', 'BIDV', 'techfest@techfest.vn', '0987654321', '2025-11-17 10:15:00.000000', 'Ngày hội Công nghệ Quốc gia', 'Techfest Vietnam', NULL, 'user-uuid-006');
INSERT INTO `organizers` VALUES ('ORGA009', 'HOANG VAN G', '202020202', 'Chi nhánh Đồng Nai', 'Agribank', 'info@rmit.edu.vn', '02837761300', '2025-11-17 10:16:00.000000', 'Đại học RMIT Việt Nam', 'RMIT University', NULL, 'user-uuid-007');
INSERT INTO `organizers` VALUES ('ORGA010', 'NGUYEN THI H', '303030303', 'Chi nhánh Vũng Tàu', 'MB Bank', 'vietnam@operationsmile.org', '02439365426', '2025-11-17 10:17:00.000000', 'Tổ chức Phẫu thuật Nụ cười', 'Operation Smile', NULL, 'user-uuid-008');
INSERT INTO `organizers` VALUES ('ORGA011', 'TRAN VAN I', '404040404', 'Chi nhánh Phú Quốc', 'VPBank', 'info@sungroup.com.vn', '0919108888', '2025-11-17 10:18:00.000000', 'Tập đoàn Sun Group', 'Sun Group', NULL, 'user-uuid-009');
INSERT INTO `organizers` VALUES ('ORGA012', 'LE THI K', '505050505', 'Chi nhánh Nha Trang', 'HDBank', 'hello@thenewdistrict.com', '0938680199', '2025-11-17 10:19:00.000000', 'Chợ phiên thời trang', 'The New District', NULL, 'user-uuid-010');
INSERT INTO `organizers` VALUES ('ORGA013', 'LE QUANG HUY', '0971316271', 'CN Hồ Chí Minh', 'MBB', 'lequanghuy26012005@gmail.com', '0971316271', '2025-11-20 11:07:26.050026', 'Anh em là 1 nhà', 'Ae 1 nhà ', NULL, '3c999ec5-4e17-48c9-84b5-a6d598d49b27');

-- ----------------------------
-- Table structure for venues
-- ----------------------------
DROP TABLE IF EXISTS `venues`;
CREATE TABLE `venues`  (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  `district` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `full_address` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  `is_active` bit(1) NULL DEFAULT NULL,
  `latitude` decimal(10, 8) NULL DEFAULT NULL,
  `longitude` decimal(11, 8) NULL DEFAULT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `province` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `street_address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `updated_at` datetime(6) NULL DEFAULT NULL,
  `venue_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ward` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of venues
-- ----------------------------
INSERT INTO `venues` VALUES ('VENU001', '2025-11-10 09:22:41.790087', 'Sân Vận Động Mỹ ĐÌnh', 'Nam Từ Liêm', 'Xã 2, Phường 1, Nam Từ Liêm, Hà Nội', b'1', NULL, NULL, 'Sân Vận Động Mỹ ĐÌnh', 'Hà Nội', 'Xã 2', NULL, 'Sân Vận Động Mỹ ĐÌnh', 'Phường 1');
INSERT INTO `venues` VALUES ('VENU002', '2025-11-17 10:20:00.000000', 'Trung tâm Hội nghị Quốc gia Việt Nam', 'Nam Từ Liêm', 'Đại lộ Thăng Long, Mễ Trì, Nam Từ Liêm, Hà Nội', b'1', 21.00620000, 105.78200000, 'Trung tâm Hội nghị Quốc gia', 'Hà Nội', 'Đại lộ Thăng Long', NULL, 'Trung tâm Hội nghị Quốc gia', 'Mễ Trì');
INSERT INTO `venues` VALUES ('VENU003', '2025-11-17 10:21:00.000000', 'Nhà thi đấu đa năng Phú Thọ', 'Quận 11', '1 Lữ Gia, Phường 15, Quận 11, TP.HCM', b'1', 10.77120000, 106.65000000, 'Nhà thi đấu Phú Thọ', 'Thành phố Hồ Chí Minh', '1 Lữ Gia', NULL, 'Nhà thi đấu Phú Thọ', 'Phường 15');
INSERT INTO `venues` VALUES ('VENU004', '2025-11-17 10:22:00.000000', 'Cung văn hóa Hữu nghị Việt Xô', 'Hoàn Kiếm', '91 Trần Hưng Đạo, Hoàn Kiếm, Hà Nội', b'1', 21.02500000, 105.84500000, 'Cung văn hóa Hữu nghị Việt Xô', 'Hà Nội', '91 Trần Hưng Đạo', NULL, 'Cung văn hóa Việt Xô', 'Trần Hưng Đạo');
INSERT INTO `venues` VALUES ('VENU005', '2025-11-17 10:23:00.000000', 'Trung tâm Hội chợ và Triển lãm Sài Gòn', 'Quận 7', '799 Nguyễn Văn Linh, Tân Phú, Quận 7, TP.HCM', b'1', 10.72970000, 106.71300000, 'SECC', 'Thành phố Hồ Chí Minh', '799 Nguyễn Văn Linh', NULL, 'SECC', 'Tân Phú');
INSERT INTO `venues` VALUES ('VENU006', '2025-11-17 10:24:00.000000', 'Khách sạn Sofitel Legend Metropole Hanoi', 'Hoàn Kiếm', '15 Ngô Quyền, Tràng Tiền, Hoàn Kiếm, Hà Nội', b'1', 21.02630000, 105.85600000, 'Khách sạn Metropole', 'Hà Nội', '15 Ngô Quyền', NULL, 'Khách sạn Metropole', 'Tràng Tiền');
INSERT INTO `venues` VALUES ('VENU007', '2025-11-17 10:25:00.000000', 'Dinh Độc Lập (Hội trường Thống Nhất)', 'Quận 1', '135 Nam Kỳ Khởi Nghĩa, Bến Thành, Quận 1, TP.HCM', b'1', 10.77690000, 106.69500000, 'Dinh Độc Lập', 'Thành phố Hồ Chí Minh', '135 Nam Kỳ Khởi Nghĩa', NULL, 'Dinh Độc Lập', 'Bến Thành');
INSERT INTO `venues` VALUES ('VENU008', '2025-11-17 10:26:00.000000', 'Khu vực Cầu Rồng', 'Sơn Trà', 'Đường Nguyễn Văn Linh, An Hải Tây, Sơn Trà, Đà Nẵng', b'1', 16.06080000, 108.22700000, 'Cầu Rồng', 'Đà Nẵng', 'Đường Nguyễn Văn Linh', NULL, 'Cầu Rồng', 'An Hải Tây');
INSERT INTO `venues` VALUES ('VENU009', '2025-11-17 10:27:00.000000', 'Đại học Bách Khoa Hà Nội', 'Hai Bà Trưng', '1 Đại Cồ Việt, Bách Khoa, Hai Bà Trưng, Hà Nội', b'1', 21.00690000, 105.84200000, 'Đại học Bách Khoa Hà Nội', 'Hà Nội', '1 Đại Cồ Việt', NULL, 'Hội trường C1 - Bách Khoa HN', 'Bách Khoa');
INSERT INTO `venues` VALUES ('VENU010', '2025-11-17 10:28:00.000000', 'Thảo Cầm Viên Sài Gòn', 'Quận 1', '2 Nguyễn Bỉnh Khiêm, Bến Nghé, Quận 1, TP.HCM', b'1', 10.78500000, 106.70400000, 'Thảo Cầm Viên', 'Thành phố Hồ Chí Minh', '2 Nguyễn Bỉnh Khiêm', NULL, 'Thảo Cầm Viên', 'Bến Nghé');
INSERT INTO `venues` VALUES ('VENU011', '2025-11-17 10:29:00.000000', 'The Adora Center', 'Tân Bình', '431 Hoàng Văn Thụ, Phường 4, Tân Bình, TP.HCM', b'1', 10.79600000, 106.65700000, 'The Adora Center', 'Thành phố Hồ Chí Minh', '431 Hoàng Văn Thụ', NULL, 'The Adora Center', 'Phường 4');

SET FOREIGN_KEY_CHECKS = 1;
