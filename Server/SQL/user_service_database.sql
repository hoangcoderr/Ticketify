/*
 Navicat Premium Dump SQL

 Source Server         : DockerDB
 Source Server Type    : MySQL
 Source Server Version : 80044 (8.0.44)
 Source Host           : localhost:3307
 Source Schema         : user_service

 Target Server Type    : MySQL
 Target Server Version : 80044 (8.0.44)
 File Encoding         : 65001

 Date: 23/11/2025 17:55:55
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users`  (
  `user_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `full_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `phone` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `role` enum('USER','ADMIN') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` timestamp NOT NULL,
  `google_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `profile_picture` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `oauth_provider` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  PRIMARY KEY (`user_id`) USING BTREE,
  UNIQUE INDEX `email`(`email` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of users
-- ----------------------------
INSERT INTO `users` VALUES ('263fbad7-85fe-44f5-aa86-edc1d40bfa3a', 'Huy Lê', '', 'water5ngan@gmail.com', '0973136271', 'ADMIN', '2025-11-17 15:00:09', '109592930823726417200', 'https://lh3.googleusercontent.com/a/ACg8ocLGRMo1M7m3cRl0Y_hO67sP9D4lra0EOuS2Iu7MCSZC2LSByA=s96-c', 'GOOGLE');
INSERT INTO `users` VALUES ('3c999ec5-4e17-48c9-84b5-a6d598d49b27', 'Huy Le', '', 'lequanghuy26012005@gmail.com', NULL, 'USER', '2025-11-19 16:46:18', '103152754771339734180', 'https://lh3.googleusercontent.com/a/ACg8ocLTXrdb25C8MrVC5U9xvLXSN0Hef6FpBx7f7Gj6EZxeNCgfBOY=s96-c', 'GOOGLE');
INSERT INTO `users` VALUES ('8391f94f-a584-4239-91a3-378399ab3bf9', 'ronaldo@gmail.com', '$2a$10$aR77Mj8s9dP64F/XM9d7pOguqvOv4YDAYnPMYX1z.7puuqv3p61N.', 'ronaldo@gmail.com', NULL, 'USER', '2025-11-17 10:16:28', NULL, NULL, NULL);
INSERT INTO `users` VALUES ('8921637c-556a-47ef-8f2d-d3c6a5b2e866', 'Dao Nguyen Hoang', '', 'longsxicam@gmail.com', NULL, 'ADMIN', '2025-11-19 15:41:14', '103250454269891727247', 'https://lh3.googleusercontent.com/a/ACg8ocLDBhpXaeR97ggsxOsbeJeOy_Q_XwK9mLZ2Xsm6DuKlZMUs-w=s96-c', 'GOOGLE');
INSERT INTO `users` VALUES ('aacd2a3c-005f-4275-bac1-08e4b3e3fbe2', 'Tài Khoản Lê', '', 'taikhoanle759@gmail.com', NULL, 'USER', '2025-11-13 22:54:01', '107262541112122508818', 'https://lh3.googleusercontent.com/a/ACg8ocKsrAtieTQMNcA-qYOgQ6U72Or8wH2KZG2zbA8rkuGj1SGkaw=s96-c', 'GOOGLE');
INSERT INTO `users` VALUES ('d7939640-7c44-4573-8304-83256725a1d5', 'Hoàng Đào Nguyễn', '', 'dhoang1234sp@gmail.com', NULL, 'USER', '2025-11-23 16:15:14', '103540306709942385671', 'https://lh3.googleusercontent.com/a/ACg8ocJ8HUh9Jw_SqkQX7TkFd8Q4jfxINaE9X8eIOaW5QeH0Rq8y-Av2=s96-c', 'GOOGLE');
INSERT INTO `users` VALUES ('e5c8014e-a1c0-464c-955f-d79309011122', 'ka Sha', '', 'ska497376@gmail.com', NULL, 'USER', '2025-11-13 22:25:54', '107818749326206061269', 'https://lh3.googleusercontent.com/a/ACg8ocIBiXqz7VbasRlmpW-4cgHA9Rb0mLuubfzJct86beVmnJLtYg=s96-c', 'GOOGLE');

SET FOREIGN_KEY_CHECKS = 1;
