-- =============================================
-- INSERT ORDER_FAILED EMAIL TEMPLATE (SAFE VERSION)
-- Sử dụng UUID để tránh trùng ID
-- =============================================

USE notification_service;

-- Xóa template ORDER_FAILED nếu đã tồn tại
DELETE FROM `email_templates` WHERE `template_code` = 'ORDER_FAILED';

-- Insert ORDER_FAILED Template với UUID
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
    `max_attachment_size_mb`,
    `version`,
    `is_active`,
    `is_default`,
    `is_archived`,
    `is_test_variant`,
    `usage_count`,
    `avg_open_rate`,
    `avg_click_rate`,
    `created_by`,
    `created_at`,
    `updated_at`
) VALUES (
    UUID(),  -- Tự động tạo UUID để tránh trùng
    'ORDER_FAILED',
    'Thông báo đơn hàng thất bại',
    'Email thông báo khi đơn hàng bị hủy do thanh toán thất bại hoặc lỗi xử lý',
    'ORDER_FAILED',
    'transactional',
    'HIGH',
    'vi',
    'Đơn hàng {{orderNumber}} không thành công',
    'Đơn hàng của bạn đã bị hủy. Vui lòng thử lại.',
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
                        <td style="background: linear-gradient(135deg, #e53935 0%, #d32f2f 100%); padding: 30px; text-align: center;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px;">❌ Đơn hàng không thành công</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 40px 30px;">
                            <h2 style="margin: 0 0 15px 0; color: #333;">Xin chào {{customerName}},</h2>
                            <p style="margin: 0 0 25px 0; color: #666; font-size: 16px; line-height: 1.6;">
                                Rất tiếc, đơn hàng của bạn không thể được xử lý thành công và đã bị hủy.
                            </p>
                            
                            <!-- Order Info Box -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%); border-radius: 12px; padding: 25px; margin: 20px 0; border: 2px solid #e53935;">
                                <tr>
                                    <td>
                                        <h3 style="margin: 0 0 15px 0; color: #e53935; font-size: 20px;">📋 Thông tin đơn hàng</h3>
                                        <table width="100%" cellpadding="8" cellspacing="0">
                                            <tr>
                                                <td style="color: #666; font-size: 14px; padding: 5px 0;"><strong>Mã đơn hàng:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right; padding: 5px 0;">{{orderNumber}}</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #666; font-size: 14px; padding: 5px 0;"><strong>Sự kiện:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right; padding: 5px 0;">{{eventTitle}}</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #666; font-size: 14px; padding: 5px 0;"><strong>Ngày đặt:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right; padding: 5px 0;">{{orderDate}}</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #666; font-size: 14px; padding: 5px 0;"><strong>Số tiền:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right; padding: 5px 0;">{{totalAmount}} VND</td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Failure Reason -->
                            <table width="100%" cellpadding="20" cellspacing="0" style="background-color: #fff3e0; border-left: 4px solid #ff9800; border-radius: 8px; margin: 20px 0;">
                                <tr>
                                    <td>
                                        <p style="margin: 0 0 10px 0; color: #e65100; font-weight: bold; font-size: 16px;">⚠️ Lý do:</p>
                                        <p style="margin: 0; color: #666; font-size: 14px; line-height: 1.6;">{{failureReason}}</p>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Next Steps -->
                            <table width="100%" cellpadding="20" cellspacing="0" style="background-color: #e3f2fd; border-radius: 8px; margin: 20px 0;">
                                <tr>
                                    <td>
                                        <p style="margin: 0 0 15px 0; color: #1565c0; font-weight: bold; font-size: 16px;">💡 Bạn có thể làm gì tiếp theo?</p>
                                        <p style="margin: 5px 0; color: #424242; font-size: 14px;">• Kiểm tra lại thông tin thanh toán của bạn</p>
                                        <p style="margin: 5px 0; color: #424242; font-size: 14px;">• Đảm bảo tài khoản có đủ số dư</p>
                                        <p style="margin: 5px 0; color: #424242; font-size: 14px;">• Thử lại với phương thức thanh toán khác</p>
                                        <p style="margin: 5px 0; color: #424242; font-size: 14px;">• Liên hệ ngân hàng nếu vấn đề vẫn tiếp diễn</p>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- CTA Button -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                                <tr>
                                    <td align="center">
                                        <a href="{{eventUrl}}" style="display: inline-block; padding: 16px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 50px; font-size: 16px; font-weight: bold; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
                                            🔄 Đặt vé lại
                                        </a>
                                    </td>
                                </tr>
                            </table>
                            
                            <p style="margin: 25px 0 0 0; color: #666; font-size: 14px; line-height: 1.6; text-align: center;">
                                Nếu bạn cần hỗ trợ, vui lòng liên hệ với chúng tôi. Chúng tôi luôn sẵn sàng giúp đỡ! 💬
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #e0e0e0;">
                            <p style="margin: 0 0 10px 0; color: #666; font-size: 14px;">© 2025 Ticketify</p>
                            <p style="margin: 0; color: #999; font-size: 12px;">Liên hệ hỗ trợ: support@ticketify.com | Hotline: 1900-xxxx</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>',
    'Xin chào {{customerName}}, Đơn hàng {{orderNumber}} của bạn không thành công. Sự kiện: {{eventTitle}}. Số tiền: {{totalAmount}} VND. Lý do: {{failureReason}}. Vui lòng thử lại hoặc liên hệ hỗ trợ.',
    'transactional',
    '["customerName", "orderNumber", "eventTitle", "orderDate", "totalAmount", "failureReason"]',
    '["eventUrl", "supportEmail", "supportPhone", "eventDate", "venue"]',
    0,
    10,
    '1.0.0',
    1,
    1,
    0,
    0,
    0,
    0.00,
    0.00,
    'SYSTEM',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- Kiểm tra kết quả
SELECT 
    id,
    template_code, 
    template_name, 
    template_type, 
    is_active 
FROM email_templates 
WHERE template_code = 'ORDER_FAILED';
