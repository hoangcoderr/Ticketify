-- =============================================
-- INSERT TICKET TYPES FOR TICKET SERVICE
-- Dựa trên event sessions đã tạo
-- =============================================

USE ticket_service;

-- =============================================
-- TICKET TYPES - ÂM NHẠC
-- =============================================

-- Sơn Tùng M-TP - Đêm 1
INSERT INTO `ticket_types` (`id`, `event_id`, `session_id`, `ticket_name`, `ticket_description`, `price`, `currency`, `total_quantity`, `available_quantity`, `reserved_quantity`, `sold_quantity`, `is_active`, `created_at`, `updated_at`) VALUES
('TT_MUSIC_001_1_VIP', 'EVT_MUSIC_001', 'SES_MUSIC_001_1', 'VIP', 'Khu vực VIP gần sân khấu nhất, ghế ngồi tốt nhất', 2500000, 'VND', 200, 200, 0, 0, 1, NOW(), NOW()),
('TT_MUSIC_001_1_A', 'EVT_MUSIC_001', 'SES_MUSIC_001_1', 'Hạng A', 'Khu vực hạng A, tầm nhìn tốt', 1500000, 'VND', 500, 500, 0, 0, 1, NOW(), NOW()),
('TT_MUSIC_001_1_B', 'EVT_MUSIC_001', 'SES_MUSIC_001_1', 'Hạng B', 'Khu vực hạng B, giá phải chăng', 800000, 'VND', 800, 800, 0, 0, 1, NOW(), NOW()),
('TT_MUSIC_001_1_C', 'EVT_MUSIC_001', 'SES_MUSIC_001_1', 'Hạng C', 'Khu vực hạng C, giá rẻ', 500000, 'VND', 1000, 1000, 0, 0, 1, NOW(), NOW()),

-- Sơn Tùng M-TP - Đêm 2
('TT_MUSIC_001_2_VIP', 'EVT_MUSIC_001', 'SES_MUSIC_001_2', 'VIP', 'Khu vực VIP gần sân khấu nhất, ghế ngồi tốt nhất', 2500000, 'VND', 200, 200, 0, 0, 1, NOW(), NOW()),
('TT_MUSIC_001_2_A', 'EVT_MUSIC_001', 'SES_MUSIC_001_2', 'Hạng A', 'Khu vực hạng A, tầm nhìn tốt', 1500000, 'VND', 500, 500, 0, 0, 1, NOW(), NOW()),
('TT_MUSIC_001_2_B', 'EVT_MUSIC_001', 'SES_MUSIC_001_2', 'Hạng B', 'Khu vực hạng B, giá phải chăng', 800000, 'VND', 800, 800, 0, 0, 1, NOW(), NOW()),
('TT_MUSIC_001_2_C', 'EVT_MUSIC_001', 'SES_MUSIC_001_2', 'Hạng C', 'Khu vực hạng C, giá rẻ', 500000, 'VND', 1000, 1000, 0, 0, 1, NOW(), NOW()),

-- Giao hưởng Mùa Xuân
('TT_MUSIC_002_VIP', 'EVT_MUSIC_002', 'SES_MUSIC_002', 'VIP', 'Ghế VIP tầng 1, tầm nhìn tuyệt vời', 1200000, 'VND', 150, 150, 0, 0, 1, NOW(), NOW()),
('TT_MUSIC_002_A', 'EVT_MUSIC_002', 'SES_MUSIC_002', 'Hạng A', 'Ghế hạng A tầng 1', 800000, 'VND', 300, 300, 0, 0, 1, NOW(), NOW()),
('TT_MUSIC_002_B', 'EVT_MUSIC_002', 'SES_MUSIC_002', 'Hạng B', 'Ghế hạng B tầng 2', 500000, 'VND', 400, 400, 0, 0, 1, NOW(), NOW()),

-- Mỹ Tâm
('TT_MUSIC_003_VIP', 'EVT_MUSIC_003', 'SES_MUSIC_003', 'VIP', 'Khu vực VIP có cơ hội gặp gỡ ca sĩ', 3000000, 'VND', 100, 100, 0, 0, 1, NOW(), NOW()),
('TT_MUSIC_003_A', 'EVT_MUSIC_003', 'SES_MUSIC_003', 'Hạng A', 'Khu vực hạng A gần sân khấu', 1800000, 'VND', 400, 400, 0, 0, 1, NOW(), NOW()),
('TT_MUSIC_003_B', 'EVT_MUSIC_003', 'SES_MUSIC_003', 'Hạng B', 'Khu vực hạng B', 1200000, 'VND', 600, 600, 0, 0, 1, NOW(), NOW()),
('TT_MUSIC_003_C', 'EVT_MUSIC_003', 'SES_MUSIC_003', 'Hạng C', 'Khu vực hạng C', 800000, 'VND', 900, 900, 0, 0, 1, NOW(), NOW()),

-- Countdown 2026
('TT_MUSIC_004_VIP', 'EVT_MUSIC_004', 'SES_MUSIC_004', 'VIP', 'Khu vực VIP có suất ăn và đồ uống', 3500000, 'VND', 300, 300, 0, 0, 1, NOW(), NOW()),
('TT_MUSIC_004_A', 'EVT_MUSIC_004', 'SES_MUSIC_004', 'Hạng A', 'Khu vực hạng A', 2000000, 'VND', 700, 700, 0, 0, 1, NOW(), NOW()),
('TT_MUSIC_004_B', 'EVT_MUSIC_004', 'SES_MUSIC_004', 'Hạng B', 'Khu vực hạng B', 1200000, 'VND', 1000, 1000, 0, 0, 1, NOW(), NOW()),

-- Đen Vâu
('TT_MUSIC_005_VIP', 'EVT_MUSIC_005', 'SES_MUSIC_005', 'VIP', 'Khu vực VIP gần sân khấu', 1500000, 'VND', 150, 150, 0, 0, 1, NOW(), NOW()),
('TT_MUSIC_005_A', 'EVT_MUSIC_005', 'SES_MUSIC_005', 'Hạng A', 'Khu vực hạng A', 900000, 'VND', 400, 400, 0, 0, 1, NOW(), NOW()),
('TT_MUSIC_005_B', 'EVT_MUSIC_005', 'SES_MUSIC_005', 'Hạng B', 'Khu vực hạng B', 600000, 'VND', 600, 600, 0, 0, 1, NOW(), NOW());


-- =============================================
-- TICKET TYPES - THỂ THAO
-- =============================================

-- V-League Chung kết
INSERT INTO `ticket_types` (`id`, `event_id`, `session_id`, `ticket_name`, `ticket_description`, `price`, `currency`, `total_quantity`, `available_quantity`, `reserved_quantity`, `sold_quantity`, `is_active`, `created_at`, `updated_at`) VALUES
('TT_SPORT_001_VIP', 'EVT_SPORT_001', 'SES_SPORT_001', 'VIP', 'Ghế VIP khu vực trung tâm', 1500000, 'VND', 500, 500, 0, 0, 1, NOW(), NOW()),
('TT_SPORT_001_A', 'EVT_SPORT_001', 'SES_SPORT_001', 'Hạng A', 'Ghế hạng A tầm nhìn tốt', 800000, 'VND', 2000, 2000, 0, 0, 1, NOW(), NOW()),
('TT_SPORT_001_B', 'EVT_SPORT_001', 'SES_SPORT_001', 'Hạng B', 'Ghế hạng B', 500000, 'VND', 5000, 5000, 0, 0, 1, NOW(), NOW()),
('TT_SPORT_001_C', 'EVT_SPORT_001', 'SES_SPORT_001', 'Hạng C', 'Ghế hạng C giá rẻ', 300000, 'VND', 10000, 10000, 0, 0, 1, NOW(), NOW()),

-- Marathon
('TT_SPORT_002_FULL', 'EVT_SPORT_002', 'SES_SPORT_002', 'Full Marathon 42km', 'Cự ly 42km - Dành cho VĐV chuyên nghiệp', 800000, 'VND', 500, 500, 0, 0, 1, NOW(), NOW()),
('TT_SPORT_002_HALF', 'EVT_SPORT_002', 'SES_SPORT_002', 'Half Marathon 21km', 'Cự ly 21km - Dành cho người có kinh nghiệm', 500000, 'VND', 1000, 1000, 0, 0, 1, NOW(), NOW()),
('TT_SPORT_002_FUN', 'EVT_SPORT_002', 'SES_SPORT_002', 'Fun Run 5km', 'Cự ly 5km - Dành cho mọi người', 300000, 'VND', 2000, 2000, 0, 0, 1, NOW(), NOW()),

-- Tennis - Bán kết
('TT_SPORT_003_1_VIP', 'EVT_SPORT_003', 'SES_SPORT_003_1', 'VIP', 'Ghế VIP gần sân', 1200000, 'VND', 100, 100, 0, 0, 1, NOW(), NOW()),
('TT_SPORT_003_1_A', 'EVT_SPORT_003', 'SES_SPORT_003_1', 'Hạng A', 'Ghế hạng A', 700000, 'VND', 300, 300, 0, 0, 1, NOW(), NOW()),
('TT_SPORT_003_1_B', 'EVT_SPORT_003', 'SES_SPORT_003_1', 'Hạng B', 'Ghế hạng B', 400000, 'VND', 500, 500, 0, 0, 1, NOW(), NOW()),

-- Tennis - Chung kết
('TT_SPORT_003_2_VIP', 'EVT_SPORT_003', 'SES_SPORT_003_2', 'VIP', 'Ghế VIP gần sân', 1500000, 'VND', 100, 100, 0, 0, 1, NOW(), NOW()),
('TT_SPORT_003_2_A', 'EVT_SPORT_003', 'SES_SPORT_003_2', 'Hạng A', 'Ghế hạng A', 900000, 'VND', 300, 300, 0, 0, 1, NOW(), NOW()),
('TT_SPORT_003_2_B', 'EVT_SPORT_003', 'SES_SPORT_003_2', 'Hạng B', 'Ghế hạng B', 500000, 'VND', 500, 500, 0, 0, 1, NOW(), NOW()),

-- Bóng rổ All-Star
('TT_SPORT_004_VIP', 'EVT_SPORT_004', 'SES_SPORT_004', 'VIP', 'Ghế VIP courtside', 2000000, 'VND', 50, 50, 0, 0, 1, NOW(), NOW()),
('TT_SPORT_004_A', 'EVT_SPORT_004', 'SES_SPORT_004', 'Hạng A', 'Ghế hạng A', 800000, 'VND', 200, 200, 0, 0, 1, NOW(), NOW()),
('TT_SPORT_004_B', 'EVT_SPORT_004', 'SES_SPORT_004', 'Hạng B', 'Ghế hạng B', 500000, 'VND', 400, 400, 0, 0, 1, NOW(), NOW()),
('TT_SPORT_004_C', 'EVT_SPORT_004', 'SES_SPORT_004', 'Hạng C', 'Ghế hạng C', 300000, 'VND', 600, 600, 0, 0, 1, NOW(), NOW());


-- =============================================
-- TICKET TYPES - SÂN KHẤU
-- =============================================

-- Số Đỏ - Suất 1
INSERT INTO `ticket_types` (`id`, `event_id`, `session_id`, `ticket_name`, `ticket_description`, `price`, `currency`, `total_quantity`, `available_quantity`, `reserved_quantity`, `sold_quantity`, `is_active`, `created_at`, `updated_at`) VALUES
('TT_STAGE_001_1_VIP', 'EVT_STAGE_001', 'SES_STAGE_001_1', 'VIP', 'Ghế VIP hàng đầu', 800000, 'VND', 50, 50, 0, 0, 1, NOW(), NOW()),
('TT_STAGE_001_1_A', 'EVT_STAGE_001', 'SES_STAGE_001_1', 'Hạng A', 'Ghế hạng A', 500000, 'VND', 150, 150, 0, 0, 1, NOW(), NOW()),
('TT_STAGE_001_1_B', 'EVT_STAGE_001', 'SES_STAGE_001_1', 'Hạng B', 'Ghế hạng B', 300000, 'VND', 200, 200, 0, 0, 1, NOW(), NOW()),

-- Số Đỏ - Suất 2
('TT_STAGE_001_2_VIP', 'EVT_STAGE_001', 'SES_STAGE_001_2', 'VIP', 'Ghế VIP hàng đầu', 800000, 'VND', 50, 50, 0, 0, 1, NOW(), NOW()),
('TT_STAGE_001_2_A', 'EVT_STAGE_001', 'SES_STAGE_001_2', 'Hạng A', 'Ghế hạng A', 500000, 'VND', 150, 150, 0, 0, 1, NOW(), NOW()),
('TT_STAGE_001_2_B', 'EVT_STAGE_001', 'SES_STAGE_001_2', 'Hạng B', 'Ghế hạng B', 300000, 'VND', 200, 200, 0, 0, 1, NOW(), NOW()),

-- Số Đỏ - Suất 3
('TT_STAGE_001_3_VIP', 'EVT_STAGE_001', 'SES_STAGE_001_3', 'VIP', 'Ghế VIP hàng đầu', 800000, 'VND', 50, 50, 0, 0, 1, NOW(), NOW()),
('TT_STAGE_001_3_A', 'EVT_STAGE_001', 'SES_STAGE_001_3', 'Hạng A', 'Ghế hạng A', 500000, 'VND', 150, 150, 0, 0, 1, NOW(), NOW()),
('TT_STAGE_001_3_B', 'EVT_STAGE_001', 'SES_STAGE_001_3', 'Hạng B', 'Ghế hạng B', 300000, 'VND', 200, 200, 0, 0, 1, NOW(), NOW()),

-- Cô Bé Lọ Lem - Suất 1
('TT_STAGE_002_1_VIP', 'EVT_STAGE_002', 'SES_STAGE_002_1', 'VIP', 'Ghế VIP cho gia đình', 600000, 'VND', 40, 40, 0, 0, 1, NOW(), NOW()),
('TT_STAGE_002_1_A', 'EVT_STAGE_002', 'SES_STAGE_002_1', 'Hạng A', 'Ghế hạng A', 400000, 'VND', 120, 120, 0, 0, 1, NOW(), NOW()),
('TT_STAGE_002_1_B', 'EVT_STAGE_002', 'SES_STAGE_002_1', 'Hạng B', 'Ghế hạng B', 250000, 'VND', 180, 180, 0, 0, 1, NOW(), NOW()),

-- Cô Bé Lọ Lem - Suất 2
('TT_STAGE_002_2_VIP', 'EVT_STAGE_002', 'SES_STAGE_002_2', 'VIP', 'Ghế VIP cho gia đình', 600000, 'VND', 40, 40, 0, 0, 1, NOW(), NOW()),
('TT_STAGE_002_2_A', 'EVT_STAGE_002', 'SES_STAGE_002_2', 'Hạng A', 'Ghế hạng A', 400000, 'VND', 120, 120, 0, 0, 1, NOW(), NOW()),
('TT_STAGE_002_2_B', 'EVT_STAGE_002', 'SES_STAGE_002_2', 'Hạng B', 'Ghế hạng B', 250000, 'VND', 180, 180, 0, 0, 1, NOW(), NOW()),

-- Xiếc
('TT_STAGE_003_VIP', 'EVT_STAGE_003', 'SES_STAGE_003', 'VIP', 'Ghế VIP hàng đầu', 1000000, 'VND', 80, 80, 0, 0, 1, NOW(), NOW()),
('TT_STAGE_003_A', 'EVT_STAGE_003', 'SES_STAGE_003', 'Hạng A', 'Ghế hạng A', 600000, 'VND', 200, 200, 0, 0, 1, NOW(), NOW()),
('TT_STAGE_003_B', 'EVT_STAGE_003', 'SES_STAGE_003', 'Hạng B', 'Ghế hạng B', 400000, 'VND', 300, 300, 0, 0, 1, NOW(), NOW());


-- =============================================
-- TICKET TYPES - HỘI THẢO
-- =============================================

-- Tech Summit - Ngày 1
INSERT INTO `ticket_types` (`id`, `event_id`, `session_id`, `ticket_name`, `ticket_description`, `price`, `currency`, `total_quantity`, `available_quantity`, `reserved_quantity`, `sold_quantity`, `is_active`, `created_at`, `updated_at`) VALUES
('TT_CONF_001_1_VIP', 'EVT_CONF_001', 'SES_CONF_001_1', 'VIP Pass', 'Vé VIP bao gồm bữa trưa, tài liệu, networking', 3000000, 'VND', 100, 100, 0, 0, 1, NOW(), NOW()),
('TT_CONF_001_1_STD', 'EVT_CONF_001', 'SES_CONF_001_1', 'Standard Pass', 'Vé tiêu chuẩn bao gồm bữa trưa, tài liệu', 1500000, 'VND', 400, 400, 0, 0, 1, NOW(), NOW()),

-- Tech Summit - Ngày 2
('TT_CONF_001_2_VIP', 'EVT_CONF_001', 'SES_CONF_001_2', 'VIP Pass', 'Vé VIP bao gồm bữa trưa, tài liệu, networking', 3000000, 'VND', 100, 100, 0, 0, 1, NOW(), NOW()),
('TT_CONF_001_2_STD', 'EVT_CONF_001', 'SES_CONF_001_2', 'Standard Pass', 'Vé tiêu chuẩn bao gồm bữa trưa, tài liệu', 1500000, 'VND', 400, 400, 0, 0, 1, NOW(), NOW()),

-- Khởi nghiệp
('TT_CONF_002_VIP', 'EVT_CONF_002', 'SES_CONF_002', 'VIP Pass', 'Vé VIP có cơ hội pitching trực tiếp với nhà đầu tư', 2500000, 'VND', 50, 50, 0, 0, 1, NOW(), NOW()),
('TT_CONF_002_STD', 'EVT_CONF_002', 'SES_CONF_002', 'Standard Pass', 'Vé tiêu chuẩn tham dự hội thảo', 1000000, 'VND', 300, 300, 0, 0, 1, NOW(), NOW()),
('TT_CONF_002_STU', 'EVT_CONF_002', 'SES_CONF_002', 'Student Pass', 'Vé dành cho sinh viên (cần CMND sinh viên)', 500000, 'VND', 150, 150, 0, 0, 1, NOW(), NOW()),

-- AI & ML
('TT_CONF_003_VIP', 'EVT_CONF_003', 'SES_CONF_003', 'VIP Pass', 'Vé VIP bao gồm workshop thực hành', 3500000, 'VND', 80, 80, 0, 0, 1, NOW(), NOW()),
('TT_CONF_003_STD', 'EVT_CONF_003', 'SES_CONF_003', 'Standard Pass', 'Vé tiêu chuẩn tham dự hội nghị', 1800000, 'VND', 300, 300, 0, 0, 1, NOW(), NOW()),

-- Kinh tế
('TT_CONF_004_VIP', 'EVT_CONF_004', 'SES_CONF_004', 'VIP Pass', 'Vé VIP có bữa trưa với diễn giả', 4000000, 'VND', 50, 50, 0, 0, 1, NOW(), NOW()),
('TT_CONF_004_STD', 'EVT_CONF_004', 'SES_CONF_004', 'Standard Pass', 'Vé tiêu chuẩn tham dự diễn đàn', 2000000, 'VND', 200, 200, 0, 0, 1, NOW(), NOW());

-- =============================================
-- TICKET TYPES - WORKSHOP
-- =============================================

-- Digital Marketing
INSERT INTO `ticket_types` (`id`, `event_id`, `session_id`, `ticket_name`, `ticket_description`, `price`, `currency`, `total_quantity`, `available_quantity`, `reserved_quantity`, `sold_quantity`, `is_active`, `created_at`, `updated_at`) VALUES
('TT_WORK_001_STD', 'EVT_WORK_001', 'SES_WORK_001', 'Standard Ticket', 'Vé tham gia workshop, bao gồm tài liệu và chứng chỉ', 1500000, 'VND', 50, 50, 0, 0, 1, NOW(), NOW()),

-- Nhiếp ảnh
('TT_WORK_002_STD', 'EVT_WORK_002', 'SES_WORK_002', 'Standard Ticket', 'Vé tham gia workshop, bao gồm tài liệu và chứng chỉ', 2000000, 'VND', 30, 30, 0, 0, 1, NOW(), NOW()),

-- Vẽ tranh
('TT_WORK_003_STD', 'EVT_WORK_003', 'SES_WORK_003', 'Standard Ticket', 'Vé tham gia workshop, bao gồm dụng cụ vẽ và chứng chỉ', 1200000, 'VND', 25, 25, 0, 0, 1, NOW(), NOW());

-- =============================================
-- VERIFICATION
-- =============================================
SELECT 'Data insertion completed!' AS Status;
SELECT COUNT(*) AS TotalTicketTypes FROM ticket_types;
SELECT event_id, COUNT(*) AS TicketTypesCount FROM ticket_types GROUP BY event_id;
