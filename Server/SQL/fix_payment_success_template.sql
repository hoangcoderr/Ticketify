-- =============================================
-- FIX PAYMENT_SUCCESS EMAIL TEMPLATE
-- Đảm bảo template PAYMENT_SUCCESS có is_default = 1 và is_active = 1
-- =============================================

USE notification_service;

-- Đảm bảo chỉ có 1 template PAYMENT_SUCCESS là default
-- Bước 1: Set tất cả PAYMENT_SUCCESS templates thành is_default = 0
UPDATE email_templates 
SET is_default = 0, updated_at = CURRENT_TIMESTAMP
WHERE template_type = 'PAYMENT_SUCCESS';

-- Bước 2: Set template TEMPLATE_002 (PAYMENT_SUCCESS) thành is_default = 1 và is_active = 1
UPDATE email_templates 
SET 
    is_default = 1,
    is_active = 1,
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'TEMPLATE_002' AND template_code = 'PAYMENT_SUCCESS';

-- Kiểm tra kết quả
SELECT 
    id,
    template_code,
    template_name,
    template_type,
    is_active,
    is_default,
    updated_at
FROM email_templates 
WHERE template_type = 'PAYMENT_SUCCESS'
ORDER BY is_default DESC, updated_at DESC;

-- Nếu template không tồn tại, tạo mới
INSERT INTO `email_templates` (
    `id`, 
    `template_code`, 
    `template_name`, 
    `description`, 
    `template_type`, 
    `category`, 
    `priority`, 
    `language_code`, 
    `subject_template`, 
    `preheader_text`, 
    `html_template`, 
    `text_template`, 
    `layout_type`,
    `required_variables`, 
    `optional_variables`,
    `supports_attachments`,
    `attachment_types`,
    `max_attachment_size_mb`,
    `version`, 
    `is_active`, 
    `is_default`, 
    `is_archived`,
    `is_test_variant`,
    `usage_count`,
    `created_at`, 
    `updated_at`
)
SELECT 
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
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px 0;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <tr>
                        <td style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); padding: 30px; text-align: center;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px;">🎫 Vé điện tử của bạn</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 40px 30px;">
                            <h2 style="margin: 0 0 15px 0; color: #333;">Xin chào {{customerName}},</h2>
                            <p style="margin: 0 0 25px 0; color: #666; font-size: 16px; line-height: 1.6;">
                                🎉 <strong>Thanh toán thành công!</strong> Vé điện tử của bạn đã sẵn sàng.
                            </p>
                            
                            <!-- Ticket Box -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="border: 3px solid #11998e; border-radius: 12px; overflow: hidden; margin: 20px 0;">
                                <tr>
                                    <td style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); padding: 20px; text-align: center;">
                                        <h3 style="margin: 0; color: #ffffff; font-size: 22px;">{{eventTitle}}</h3>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 25px; background-color: #f8fff8;">
                                        <table width="100%" cellpadding="8" cellspacing="0">
                                            <tr>
                                                <td style="color: #666; font-size: 14px;"><strong>🕒 Thời gian:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right;">{{eventDateTime}}</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #666; font-size: 14px;"><strong>📍 Địa điểm:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right;">{{venue}}</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #666; font-size: 14px;"><strong>🎟️ Loại vé:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right;">{{ticketTypeName}}</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #666; font-size: 14px;"><strong>🔢 Số lượng:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right;">{{ticketQuantity}} vé</td>
                                            </tr>
                                        </table>
                                        
                                        <!-- QR Code -->
                                        <div style="text-align: center; margin: 30px 0; padding: 20px; background-color: #ffffff; border-radius: 8px; border: 2px dashed #11998e;">
                                            <p style="margin: 0 0 15px 0; color: #11998e; font-weight: bold; font-size: 16px;">Mã QR của bạn</p>
                                            <img src="{{qrCodeUrl}}" alt="QR Code" style="width: 200px; height: 200px; display: block; margin: 0 auto;"/>
                                            <p style="margin: 15px 0 0 0; color: #666; font-size: 13px;">Vui lòng xuất trình mã này tại cửa vào</p>
                                        </div>
                                    </td>
                                </tr>
                            </table>
                            
                            <table width="100%" cellpadding="15" cellspacing="0" style="background-color: #e8f5f1; border-radius: 8px; margin: 20px 0;">
                                <tr>
                                    <td>
                                        <p style="margin: 0; color: #11998e; font-size: 14px; line-height: 1.6;">
                                            <strong>💡 Lưu ý quan trọng:</strong><br>
                                            • Vui lòng đến sớm 30 phút để check-in<br>
                                            • Mang theo giấy tờ tùy thân để xác nhận<br>
                                            • Lưu mã QR để truy cập nhanh chóng
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #e0e0e0;">
                            <p style="margin: 0; color: #666; font-size: 14px;">© 2025 Ticketify - Chúc bạn có trải nghiệm tuyệt vời! 🎉</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>',
    'Xin chào {{customerName}}, Thanh toán thành công! Vé điện tử: {{eventTitle}}. Thời gian: {{eventDateTime}}. Địa điểm: {{venue}}. Loại vé: {{ticketTypeName}}. Số lượng: {{ticketQuantity}} vé.',
    'transactional',
    '["customerName", "eventTitle", "eventDateTime", "venue", "ticketTypeName", "ticketQuantity", "qrCodeUrl"]',
    '["orderNumber", "totalAmount", "seatInfo"]',
    1,
    '["qr-code", "pdf-ticket"]',
    10,
    '1.0.0',
    1,
    1,
    0,
    0,
    0,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
WHERE NOT EXISTS (
    SELECT 1 FROM email_templates WHERE id = 'TEMPLATE_002' AND template_code = 'PAYMENT_SUCCESS'
);

-- Kiểm tra lại sau khi update
SELECT 
    id,
    template_code,
    template_name,
    template_type,
    is_active,
    is_default,
    created_at,
    updated_at
FROM email_templates 
WHERE template_type = 'PAYMENT_SUCCESS'
ORDER BY is_default DESC, updated_at DESC;

-- Kiểm tra xem có template nào với is_default = 1 không
SELECT 
    COUNT(*) as default_template_count
FROM email_templates 
WHERE template_type = 'PAYMENT_SUCCESS' AND is_default = 1;

-- Nếu không có template nào với is_default = 1, set template đầu tiên thành default
UPDATE email_templates 
SET is_default = 1, updated_at = CURRENT_TIMESTAMP
WHERE id = (
    SELECT id FROM (
        SELECT id FROM email_templates 
        WHERE template_type = 'PAYMENT_SUCCESS' 
        ORDER BY created_at ASC 
        LIMIT 1
    ) AS temp
)
AND NOT EXISTS (
    SELECT 1 FROM email_templates 
    WHERE template_type = 'PAYMENT_SUCCESS' AND is_default = 1
);

