-- =============================================
-- PART 2: WORKSHOP, TRIỂN LÃM, ẨM THỰC
-- =============================================

USE event_service;

-- WORKSHOP (CATE005)
INSERT INTO `events` (`id`, `title`, `description`, `category_id`, `venue_id`, `organizer_id`, `main_image_url`, `confirmation_message`, `status`, `cancellation_reason`, `created_at`, `updated_at`, `published_at`, `last_session_end`, `is_featured`) VALUES
('EVT_WORK_001', 'Workshop Digital Marketing 2025',
'Khóa học thực hành về Marketing số với các chuyên gia. Nội dung: SEO, Content Marketing, Social Media, Google Ads, Facebook Ads.',
'CATE005', 'VENU011', 'ORGA003',
'https://res.cloudinary.com/dx9ce7uam/image/upload/v1732349876/digital_marketing.jpg',
'Nhận chứng chỉ sau khóa học. Có tài liệu và case study thực tế.',
'PUBLISHED', NULL, NOW(), NOW(), NOW(), '2025-01-25 17:00:00', 0),

('EVT_WORK_002', 'Workshop Nhiếp ảnh Chuyên nghiệp',
'Học cách chụp ảnh chuyên nghiệp từ các nhiếp ảnh gia hàng đầu. Thực hành với model, ánh sáng studio, chỉnh sửa ảnh.',
'CATE005', 'VENU011', 'ORGA004',
'https://res.cloudinary.com/dx9ce7uam/image/upload/v1732349876/photography_workshop.jpg',
'Mang theo máy ảnh. Có model và thiết bị studio đầy đủ.',
'PUBLISHED', NULL, NOW(), NOW(), NOW(), '2025-03-08 16:00:00', 0),

('EVT_WORK_003', 'Workshop Vẽ Tranh Sơn Dầu',
'Học vẽ tranh sơn dầu từ cơ bản đến nâng cao. Họa sĩ hướng dẫn tận tình, không gian sáng tạo thoải mái.',
'CATE005', 'VENU011', 'ORGA004',
'https://res.cloudinary.com/dx9ce7uam/image/upload/v1732349876/oil_painting.jpg',
'Dụng cụ vẽ được cung cấp. Mang theo tạp dề.',
'PUBLISHED', NULL, NOW(), NOW(), NOW(), '2025-02-16 14:00:00', 0);
