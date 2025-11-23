-- =============================================
-- INSERT EVENT SESSIONS AND TICKET TYPES
-- Dựa trên events đã tạo
-- =============================================

USE event_service;

-- =============================================
-- EVENT SESSIONS
-- =============================================

-- Sessions cho ÂM NHẠC
INSERT INTO `event_sessions` (`id`, `event_id`, `event_name`, `session_name`, `start_datetime`, `end_datetime`, `sale_start_datetime`, `sale_end_datetime`, `created_at`, `updated_at`) VALUES
-- Sơn Tùng M-TP (2 đêm)
('SES_MUSIC_001_1', 'EVT_MUSIC_001', 'Đêm nhạc Sơn Tùng M-TP 2025', 'Đêm 1 - Opening Night', '2025-12-30 19:00:00', '2025-12-30 23:00:00', '2024-11-01 00:00:00', '2025-12-30 12:00:00', NOW(), NOW()),
('SES_MUSIC_001_2', 'EVT_MUSIC_001', 'Đêm nhạc Sơn Tùng M-TP 2025', 'Đêm 2 - Grand Finale', '2025-12-31 19:00:00', '2025-12-31 23:00:00', '2024-11-01 00:00:00', '2025-12-31 12:00:00', NOW(), NOW()),

-- Giao hưởng Mùa Xuân
('SES_MUSIC_002', 'EVT_MUSIC_002', 'Hòa nhạc Giao hưởng Mùa Xuân', 'Buổi tối Thứ 7', '2025-02-15 19:00:00', '2025-02-15 22:00:00', '2024-12-01 00:00:00', '2025-02-15 12:00:00', NOW(), NOW()),

-- Mỹ Tâm
('SES_MUSIC_003', 'EVT_MUSIC_003', 'Live Concert Mỹ Tâm - Tri Âm', 'Đêm nhạc duy nhất', '2025-03-20 19:30:00', '2025-03-20 22:30:00', '2025-01-01 00:00:00', '2025-03-20 12:00:00', NOW(), NOW()),

-- Countdown 2026
('SES_MUSIC_004', 'EVT_MUSIC_004', 'Đại nhạc hội Countdown 2026', 'Đêm Countdown', '2025-12-31 20:00:00', '2026-01-01 01:00:00', '2025-11-01 00:00:00', '2025-12-31 12:00:00', NOW(), NOW()),

-- Đen Vâu
('SES_MUSIC_005', 'EVT_MUSIC_005', 'Đen Vâu Live Concert', 'Đêm nhạc duy nhất', '2025-05-10 19:00:00', '2025-05-10 21:00:00', '2025-03-01 00:00:00', '2025-05-10 12:00:00', NOW(), NOW());


-- Sessions cho THỂ THAO
INSERT INTO `event_sessions` (`id`, `event_id`, `event_name`, `session_name`, `start_datetime`, `end_datetime`, `sale_start_datetime`, `sale_end_datetime`, `created_at`, `updated_at`) VALUES
-- V-League
('SES_SPORT_001', 'EVT_SPORT_001', 'Chung kết V-League 2025', 'Trận Chung kết', '2025-11-30 18:00:00', '2025-11-30 21:00:00', '2025-10-01 00:00:00', '2025-11-30 12:00:00', NOW(), NOW()),

-- Marathon
('SES_SPORT_002', 'EVT_SPORT_002', 'Marathon TP.HCM 2025', 'Ngày thi đấu chính', '2025-01-15 05:00:00', '2025-01-15 12:00:00', '2024-10-01 00:00:00', '2025-01-10 23:59:00', NOW(), NOW()),

-- Tennis (2 ngày)
('SES_SPORT_003_1', 'EVT_SPORT_003', 'Giải Tennis Mở rộng Việt Nam', 'Vòng Bán kết', '2025-02-27 14:00:00', '2025-02-27 18:00:00', '2025-01-01 00:00:00', '2025-02-27 08:00:00', NOW(), NOW()),
('SES_SPORT_003_2', 'EVT_SPORT_003', 'Giải Tennis Mở rộng Việt Nam', 'Vòng Chung kết', '2025-02-28 14:00:00', '2025-02-28 18:00:00', '2025-01-01 00:00:00', '2025-02-28 08:00:00', NOW(), NOW()),

-- Bóng rổ
('SES_SPORT_004', 'EVT_SPORT_004', 'Giải Bóng rổ VBA All-Star', 'Trận All-Star', '2025-04-12 18:00:00', '2025-04-12 21:00:00', '2025-03-01 00:00:00', '2025-04-12 12:00:00', NOW(), NOW());

-- Sessions cho SÂN KHẤU
INSERT INTO `event_sessions` (`id`, `event_id`, `event_name`, `session_name`, `start_datetime`, `end_datetime`, `sale_start_datetime`, `sale_end_datetime`, `created_at`, `updated_at`) VALUES
-- Số Đỏ (3 suất)
('SES_STAGE_001_1', 'EVT_STAGE_001', 'Kịch Nói: Số Đỏ', 'Suất Thứ 6 tối', '2025-03-14 19:30:00', '2025-03-14 21:30:00', '2025-02-01 00:00:00', '2025-03-14 12:00:00', NOW(), NOW()),
('SES_STAGE_001_2', 'EVT_STAGE_001', 'Kịch Nói: Số Đỏ', 'Suất Thứ 7 tối', '2025-03-15 19:30:00', '2025-03-15 21:30:00', '2025-02-01 00:00:00', '2025-03-15 12:00:00', NOW(), NOW()),
('SES_STAGE_001_3', 'EVT_STAGE_001', 'Kịch Nói: Số Đỏ', 'Suất Chủ nhật chiều', '2025-03-16 15:00:00', '2025-03-16 17:00:00', '2025-02-01 00:00:00', '2025-03-16 12:00:00', NOW(), NOW()),

-- Cô Bé Lọ Lem (2 suất)
('SES_STAGE_002_1', 'EVT_STAGE_002', 'Nhạc kịch: Cô Bé Lọ Lem', 'Suất Thứ 7 chiều', '2025-02-08 14:00:00', '2025-02-08 16:00:00', '2025-01-01 00:00:00', '2025-02-08 10:00:00', NOW(), NOW()),
('SES_STAGE_002_2', 'EVT_STAGE_002', 'Nhạc kịch: Cô Bé Lọ Lem', 'Suất Chủ nhật chiều', '2025-02-09 14:00:00', '2025-02-09 16:00:00', '2025-01-01 00:00:00', '2025-02-09 10:00:00', NOW(), NOW()),

-- Xiếc
('SES_STAGE_003', 'EVT_STAGE_003', 'Xiếc Việt Nam - Huyền Thoại', 'Buổi tối', '2025-04-20 19:00:00', '2025-04-20 21:00:00', '2025-03-01 00:00:00', '2025-04-20 12:00:00', NOW(), NOW());


-- Sessions cho HỘI THẢO
INSERT INTO `event_sessions` (`id`, `event_id`, `event_name`, `session_name`, `start_datetime`, `end_datetime`, `sale_start_datetime`, `sale_end_datetime`, `created_at`, `updated_at`) VALUES
-- Tech Summit (2 ngày)
('SES_CONF_001_1', 'EVT_CONF_001', 'Vietnam Tech Summit 2025', 'Ngày 1 - AI & Blockchain', '2025-03-14 08:00:00', '2025-03-14 18:00:00', '2024-12-01 00:00:00', '2025-03-13 23:59:00', NOW(), NOW()),
('SES_CONF_001_2', 'EVT_CONF_001', 'Vietnam Tech Summit 2025', 'Ngày 2 - Cloud & IoT', '2025-03-15 08:00:00', '2025-03-15 18:00:00', '2024-12-01 00:00:00', '2025-03-14 23:59:00', NOW(), NOW()),

-- Khởi nghiệp
('SES_CONF_002', 'EVT_CONF_002', 'Hội thảo Khởi nghiệp 2025', 'Ngày hội nghị', '2025-02-20 08:30:00', '2025-02-20 17:00:00', '2025-01-01 00:00:00', '2025-02-19 23:59:00', NOW(), NOW()),

-- AI & ML
('SES_CONF_003', 'EVT_CONF_003', 'Hội nghị AI & Machine Learning', 'Ngày hội nghị', '2025-04-10 08:00:00', '2025-04-10 18:00:00', '2025-02-01 00:00:00', '2025-04-09 23:59:00', NOW(), NOW()),

-- Kinh tế
('SES_CONF_004', 'EVT_CONF_004', 'Diễn đàn Kinh tế Việt Nam 2025', 'Ngày diễn đàn', '2025-05-18 08:00:00', '2025-05-18 17:00:00', '2025-03-01 00:00:00', '2025-05-17 23:59:00', NOW(), NOW());

-- Sessions cho WORKSHOP
INSERT INTO `event_sessions` (`id`, `event_id`, `event_name`, `session_name`, `start_datetime`, `end_datetime`, `sale_start_datetime`, `sale_end_datetime`, `created_at`, `updated_at`) VALUES
-- Digital Marketing
('SES_WORK_001', 'EVT_WORK_001', 'Workshop Digital Marketing 2025', 'Ngày workshop', '2025-01-25 09:00:00', '2025-01-25 17:00:00', '2024-12-01 00:00:00', '2025-01-24 23:59:00', NOW(), NOW()),

-- Nhiếp ảnh
('SES_WORK_002', 'EVT_WORK_002', 'Workshop Nhiếp ảnh Chuyên nghiệp', 'Ngày workshop', '2025-03-08 09:00:00', '2025-03-08 16:00:00', '2025-02-01 00:00:00', '2025-03-07 23:59:00', NOW(), NOW()),

-- Vẽ tranh
('SES_WORK_003', 'EVT_WORK_003', 'Workshop Vẽ Tranh Sơn Dầu', 'Ngày workshop', '2025-02-16 09:00:00', '2025-02-16 14:00:00', '2025-01-01 00:00:00', '2025-02-15 23:59:00', NOW(), NOW());
