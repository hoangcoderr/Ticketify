-- =============================================
-- UPDATE PAYMENT_SUCCESS TEMPLATE TO SHOW ALL TICKETS
-- Cập nhật template để hiển thị tất cả vé trong 1 email
-- =============================================

USE notification_service;

-- Cập nhật template PAYMENT_SUCCESS để hiển thị danh sách tickets
UPDATE email_templates 
SET 
    html_template = '<!DOCTYPE html>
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
                            
                            <!-- Order Info Box -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8f9ff; border-radius: 8px; padding: 20px; margin: 20px 0; border-left: 4px solid #11998e;">
                                <tr>
                                    <td>
                                        <table width="100%" cellpadding="8" cellspacing="0">
                                            <tr>
                                                <td style="color: #666; font-size: 14px;"><strong>📋 Mã đơn hàng:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right;">{{orderNumber}}</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #666; font-size: 14px;"><strong>📅 Ngày đặt:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right;">{{orderDate}}</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #666; font-size: 14px;"><strong>🎭 Sự kiện:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right;">{{eventTitle}}</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #666; font-size: 14px;"><strong>🕒 Thời gian:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right;">{{eventDateTime}}</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #666; font-size: 14px;"><strong>🎟️ Loại vé:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right;">{{ticketTypeName}}</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #666; font-size: 14px;"><strong>🔢 Số lượng:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right;">{{ticketQuantity}} vé</td>
                                            </tr>
                                            <tr style="border-top: 2px solid #11998e; margin-top: 10px;">
                                                <td style="color: #11998e; font-size: 16px; font-weight: bold; padding-top: 10px;">💰 Tổng tiền:</td>
                                                <td style="color: #11998e; font-size: 18px; font-weight: bold; text-align: right; padding-top: 10px;">{{totalAmount}}</td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Tickets List -->
                            <div style="margin: 30px 0;">
                                <h3 style="margin: 0 0 20px 0; color: #11998e; font-size: 20px; text-align: center;">
                                    📱 Danh sách vé của bạn ({{ticketCount}} vé)
                                </h3>
                                {{ticketsHtml}}
                            </div>
                            
                            <table width="100%" cellpadding="15" cellspacing="0" style="background-color: #e8f5f1; border-radius: 8px; margin: 20px 0;">
                                <tr>
                                    <td>
                                        <p style="margin: 0; color: #11998e; font-size: 14px; line-height: 1.6;">
                                            <strong>💡 Lưu ý quan trọng:</strong><br>
                                            • Vui lòng đến sớm 30 phút để check-in<br>
                                            • Mang theo giấy tờ tùy thân để xác nhận<br>
                                            • Mỗi vé có QR code riêng, vui lòng xuất trình đúng QR code của từng vé<br>
                                            • Lưu email này để truy cập nhanh chóng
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
    updated_at = CURRENT_TIMESTAMP
WHERE template_code = 'PAYMENT_SUCCESS';

-- Kiểm tra kết quả
SELECT 
    id,
    template_code,
    template_name,
    is_active,
    is_default,
    updated_at
FROM email_templates 
WHERE template_code = 'PAYMENT_SUCCESS';

