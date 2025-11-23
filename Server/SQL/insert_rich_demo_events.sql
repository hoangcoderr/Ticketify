-- =============================================
-- INSERT RICH DEMO DATA FOR EVENT SERVICE
-- Dựa trên categories, organizers, venues hiện có
-- =============================================

USE event_service;

-- =============================================
-- EVENTS - Sự kiện đa dạng và phong phú
-- =============================================

-- ÂM NHẠC (CATE001)
INSERT INTO `events` (`id`, `title`, `description`, `category_id`, `venue_id`, `organizer_id`, `main_image_url`, `confirmation_message`, `status`, `cancellation_reason`, `created_at`, `updated_at`, `published_at`, `last_session_end`, `is_featured`) VALUES
('EVT_MUSIC_001', 'Đêm nhạc Sơn Tùng M-TP 2025', 
'Đêm nhạc hoành tráng với sự góp mặt của Sơn Tùng M-TP cùng dàn khách mời đặc biệt. Trải nghiệm âm nhạc đỉnh cao với hệ thống âm thanh, ánh sáng hiện đại nhất. Không gian sân khấu được thiết kế công phu, mang đến những màn trình diễn ấn tượng nhất.',
'CATE001', 'VENU001', 'ORGA001', 
'https://res.cloudinary.com/dx9ce7uam/image/upload/v1732349876/sontung_concert.jpg',
'Cảm ơn bạn đã đặt vé! Vui lòng đến sớm 30 phút để check-in. Mang theo CMND/CCCD để xác nhận.',
'PUBLISHED', NULL, NOW(), NOW(), NOW(), '2025-12-31 23:00:00', 1),

('EVT_MUSIC_002', 'Hòa nhạc Giao hưởng Mùa Xuân 2025',
'Đêm nhạc giao hưởng đặc sắc chào đón năm mới với dàn nhạc giao hưởng TP.HCM. Chương trình gồm các tác phẩm kinh điển của Beethoven, Mozart, Tchaikovsky cùng những giai điệu dân gian Việt Nam được phối khí hiện đại.',
'CATE001', 'VENU002', 'ORGA003',
'https://res.cloudinary.com/dx9ce7uam/image/upload/v1732349876/symphony_spring.jpg',
'Hãy mặc trang phục lịch sự khi tham dự. Không được sử dụng điện thoại trong suốt buổi biểu diễn.',
'PUBLISHED', NULL, NOW(), NOW(), NOW(), '2025-02-15 22:00:00', 1),

('EVT_MUSIC_003', 'Live Concert Mỹ Tâm - Tri Âm',
'Đêm nhạc đầy cảm xúc với nữ hoàng nhạc pop Việt Nam. Mỹ Tâm sẽ mang đến những ca khúc hit quen thuộc cùng những bản ballad sâu lắng, kết hợp với dàn nhạc acoustic đầy tinh tế.',
'CATE001', 'VENU003', 'ORGA001',
'https://res.cloudinary.com/dx9ce7uam/image/upload/v1732349876/mytam_triam.jpg',
'Vé đã bao gồm nước uống miễn phí. Có khu vực fan meeting sau show.',
'PUBLISHED', NULL, NOW(), NOW(), NOW(), '2025-03-20 22:30:00', 1),

('EVT_MUSIC_004', 'Đại nhạc hội Countdown 2026',
'Đón năm mới 2026 với đại nhạc hội hoành tráng quy tụ dàn sao Vpop đình đám. Pháo hoa rực rỡ, âm nhạc sôi động, không khí lễ hội tràn ngập.',
'CATE001', 'VENU001', 'ORGA001',
'https://res.cloudinary.com/dx9ce7uam/image/upload/v1732349876/countdown2026.jpg',
'Bữa tiệc âm nhạc đỉnh cao! Đến sớm để chọn vị trí đẹp.',
'PUBLISHED', NULL, NOW(), NOW(), NOW(), '2026-01-01 01:00:00', 1);


-- THỂ THAO (CATE002)
INSERT INTO `events` (`id`, `title`, `description`, `category_id`, `venue_id`, `organizer_id`, `main_image_url`, `confirmation_message`, `status`, `cancellation_reason`, `created_at`, `updated_at`, `published_at`, `last_session_end`, `is_featured`) VALUES
('EVT_SPORT_001', 'Chung kết V-League 2025',
'Trận chung kết V-League 2025 - Trận cầu đỉnh cao của bóng đá Việt Nam. Hai đội bóng hàng đầu tranh tài để giành chức vô địch quốc gia. Không khí sôi động, cổ động viên cuồng nhiệt.',
'CATE002', 'VENU001', 'ORGA002',
'https://res.cloudinary.com/dx9ce7uam/image/upload/v1732349876/vleague_final.jpg',
'Vui lòng không mang pháo sáng và vật dụng nguy hiểm. Tuân thủ quy định an ninh.',
'PUBLISHED', NULL, NOW(), NOW(), NOW(), '2025-11-30 21:00:00', 1),

('EVT_SPORT_002', 'Marathon TP.HCM 2025',
'Giải chạy marathon quốc tế với 3 cự ly: 5km (Fun Run), 21km (Half Marathon), 42km (Full Marathon). Tuyến đường chạy qua các địa danh nổi tiếng của Sài Gòn.',
'CATE002', 'VENU010', 'ORGA002',
'https://res.cloudinary.com/dx9ce7uam/image/upload/v1732349876/marathon_hcm.jpg',
'Nhận BIB số trước ngày thi đấu 1 ngày tại điểm đăng ký. Có giải thưởng hấp dẫn.',
'PUBLISHED', NULL, NOW(), NOW(), NOW(), '2025-01-15 12:00:00', 0),

('EVT_SPORT_003', 'Giải Tennis Mở rộng Việt Nam',
'Giải tennis chuyên nghiệp ATP 250 với sự tham gia của các tay vợt hàng đầu thế giới. Cơ hội gặp gỡ các ngôi sao quần vợt và xin chữ ký.',
'CATE002', 'VENU003', 'ORGA002',
'https://res.cloudinary.com/dx9ce7uam/image/upload/v1732349876/tennis_open.jpg',
'Vé bao gồm suất ăn nhẹ. Có khu vực VIP với ghế ngồi tốt nhất.',
'PUBLISHED', NULL, NOW(), NOW(), NOW(), '2025-02-28 18:00:00', 0),

('EVT_SPORT_004', 'Giải Bóng rổ VBA All-Star 2025',
'Trận đấu All-Star của giải bóng rổ chuyên nghiệp Việt Nam. Những pha bóng đẹp mắt, màn trình diễn slam dunk và cuộc thi ném 3 điểm hấp dẫn.',
'CATE002', 'VENU003', 'ORGA002',
'https://res.cloudinary.com/dx9ce7uam/image/upload/v1732349876/vba_allstar.jpg',
'Có hoạt động giao lưu với cầu thủ sau trận. Phù hợp cho cả gia đình.',
'PUBLISHED', NULL, NOW(), NOW(), NOW(), '2025-04-12 19:00:00', 0);


-- SÂN KHẤU (CATE003)
INSERT INTO `events` (`id`, `title`, `description`, `category_id`, `venue_id`, `organizer_id`, `main_image_url`, `confirmation_message`, `status`, `cancellation_reason`, `created_at`, `updated_at`, `published_at`, `last_session_end`, `is_featured`) VALUES
('EVT_STAGE_001', 'Kịch Nói: Số Đỏ',
'Vở kịch kinh điển của Vũ Trọng Phụng được dàn dựng lại với góc nhìn hiện đại. Dàn diễn viên tài năng, sân khấu công phu, ánh sáng ấn tượng.',
'CATE003', 'VENU004', 'ORGA004',
'https://res.cloudinary.com/dx9ce7uam/image/upload/v1732349876/so_do_play.jpg',
'Chương trình dành cho khán giả từ 16 tuổi trở lên. Thời lượng 120 phút.',
'PUBLISHED', NULL, NOW(), NOW(), NOW(), '2025-03-15 20:00:00', 1),

('EVT_STAGE_002', 'Nhạc kịch: Cô Bé Lọ Lem',
'Nhạc kịch thiếu nhi với câu chuyện cổ tích quen thuộc được dàn dựng hoành tráng. Trang phục lộng lẫy, vũ đạo đẹp mắt, âm nhạc sống động.',
'CATE003', 'VENU004', 'ORGA004',
'https://res.cloudinary.com/dx9ce7uam/image/upload/v1732349876/cinderella_musical.jpg',
'Phù hợp cho trẻ em từ 5 tuổi. Có chương trình chụp ảnh với nhân vật sau show.',
'PUBLISHED', NULL, NOW(), NOW(), NOW(), '2025-02-08 15:00:00', 0),

('EVT_STAGE_003', 'Xiếc Việt Nam - Huyền Thoại',
'Chương trình xiếc đặc sắc kết hợp giữa truyền thống và hiện đại. Những màn biểu diễn nghẹt thở, kỹ thuật cao, nghệ thuật đỉnh cao.',
'CATE003', 'VENU003', 'ORGA004',
'https://res.cloudinary.com/dx9ce7uam/image/upload/v1732349876/circus_legend.jpg',
'Không dành cho người yếu tim. Có phần tương tác với khán giả.',
'PUBLISHED', NULL, NOW(), NOW(), NOW(), '2025-04-20 19:30:00', 1);


-- HỘI THẢO (CATE004)
INSERT INTO `events` (`id`, `title`, `description`, `category_id`, `venue_id`, `organizer_id`, `main_image_url`, `confirmation_message`, `status`, `cancellation_reason`, `created_at`, `updated_at`, `published_at`, `last_session_end`, `is_featured`) VALUES
('EVT_CONF_001', 'Vietnam Tech Summit 2025',
'Hội nghị công nghệ lớn nhất Việt Nam với sự tham gia của các chuyên gia hàng đầu thế giới về AI, Blockchain, Cloud Computing. Cơ hội networking với startup và nhà đầu tư.',
'CATE004', 'VENU002', 'ORGA003',
'https://res.cloudinary.com/dx9ce7uam/image/upload/v1732349876/tech_summit.jpg',
'Vé bao gồm tài liệu, bữa trưa và coffee break. Có chứng chỉ tham dự.',
'PUBLISHED', NULL, NOW(), NOW(), NOW(), '2025-03-15 18:00:00', 1),

('EVT_CONF_002', 'Hội thảo Khởi nghiệp 2025',
'Kết nối startup với nhà đầu tư và chia sẻ kinh nghiệm khởi nghiệp từ các founder thành công. Pitching session, mentoring, networking.',
'CATE004', 'VENU006', 'ORGA006',
'https://res.cloudinary.com/dx9ce7uam/image/upload/v1732349876/startup_conf.jpg',
'Cơ hội gặp gỡ các nhà đầu tư hàng đầu. Mang theo business plan.',
'PUBLISHED', NULL, NOW(), NOW(), NOW(), '2025-02-20 17:00:00', 1),

('EVT_CONF_003', 'Hội nghị AI & Machine Learning',
'Hội nghị chuyên sâu về trí tuệ nhân tạo và học máy. Các chuyên đề: Deep Learning, Computer Vision, NLP, Reinforcement Learning.',
'CATE004', 'VENU002', 'ORGA008',
'https://res.cloudinary.com/dx9ce7uam/image/upload/v1732349876/ai_ml_conf.jpg',
'Dành cho developers và data scientists. Có workshop thực hành.',
'PUBLISHED', NULL, NOW(), NOW(), NOW(), '2025-04-10 18:00:00', 1),

('EVT_CONF_004', 'Diễn đàn Kinh tế Việt Nam 2025',
'Diễn đàn quy tụ các chuyên gia kinh tế, doanh nhân hàng đầu bàn về triển vọng kinh tế Việt Nam và khu vực.',
'CATE004', 'VENU006', 'ORGA003',
'https://res.cloudinary.com/dx9ce7uam/image/upload/v1732349876/economic_forum.jpg',
'Dành cho doanh nhân, nhà đầu tư và chuyên gia kinh tế.',
'PUBLISHED', NULL, NOW(), NOW(), NOW(), '2025-05-18 17:00:00', 0);
