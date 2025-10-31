-- =============================================
-- UPDATE NOTIFICATION EMAIL TEMPLATES TO MODERN DESIGN
-- Run this to update existing templates in notification_service
-- =============================================
-- ---------------------------- xem lại db phần này
USE notification_service;

-- Update WELCOME Template with modern design and clickable link
UPDATE email_templates 
SET 
    html_template = '<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Chào mừng đến với Ticketify</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, Helvetica, sans-serif; background-color: #f4f4f4;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px 0;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    
                    <!-- Header -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 32px; font-weight: bold;">🎟️ Ticketify</h1>
                            <p style="margin: 10px 0 0 0; color: #f0f0f0; font-size: 16px;">Nền tảng đặt vé sự kiện hàng đầu</p>
                        </td>
                    </tr>
                    
                    <!-- Body -->
                    <tr>
                        <td style="padding: 40px 30px;">
                            <h2 style="margin: 0 0 20px 0; color: #333333; font-size: 24px;">Xin chào {{customerName}}! 👋</h2>
                            <p style="margin: 0 0 15px 0; color: #666666; font-size: 16px; line-height: 1.6;">
                                Chào mừng bạn đến với <strong style="color: #667eea;">Ticketify</strong> - nơi bạn có thể khám phá và đặt vé cho hàng ngàn sự kiện thú vị!
                            </p>
                            
                            <!-- Features -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                                <tr>
                                    <td style="padding: 20px; background-color: #f8f9ff; border-radius: 8px; margin-bottom: 15px;">
                                        <h3 style="margin: 0 0 10px 0; color: #667eea; font-size: 18px;">🎭 Khám phá sự kiện</h3>
                                        <p style="margin: 0; color: #666666; font-size: 14px; line-height: 1.5;">
                                            Tìm kiếm các buổi hòa nhạc, sự kiện thể thao, hội thảo và nhiều hơn nữa
                                        </p>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 20px; background-color: #f8f9ff; border-radius: 8px; margin-bottom: 15px;">
                                        <h3 style="margin: 0 0 10px 0; color: #667eea; font-size: 18px;">⚡ Đặt vé nhanh chóng</h3>
                                        <p style="margin: 0; color: #666666; font-size: 14px; line-height: 1.5;">
                                            Thanh toán an toàn và nhận vé điện tử ngay lập tức
                                        </p>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 20px; background-color: #f8f9ff; border-radius: 8px;">
                                        <h3 style="margin: 0 0 10px 0; color: #667eea; font-size: 18px;">📱 Quản lý dễ dàng</h3>
                                        <p style="margin: 0; color: #666666; font-size: 14px; line-height: 1.5;">
                                            Theo dõi đơn hàng và lịch sử mua vé của bạn mọi lúc mọi nơi
                                        </p>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- CTA Button -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                                <tr>
                                    <td align="center">
                                        <a href="{{websiteUrl}}" style="display: inline-block; padding: 16px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 50px; font-size: 16px; font-weight: bold; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
                                            🚀 Khám phá ngay
                                        </a>
                                    </td>
                                </tr>
                            </table>
                            
                            <p style="margin: 20px 0 0 0; color: #999999; font-size: 14px; line-height: 1.5;">
                                Nếu bạn có bất kỳ câu hỏi nào, đừng ngần ngại liên hệ với đội ngũ hỗ trợ của chúng tôi.
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e0e0e0;">
                            <p style="margin: 0 0 10px 0; color: #666666; font-size: 14px;">
                                © 2025 Ticketify. All rights reserved.
                            </p>
                            <p style="margin: 0; color: #999999; font-size: 12px;">
                                Bạn nhận được email này vì đã đăng ký tài khoản Ticketify
                            </p>
                        </td>
                    </tr>
                    
                </table>
            </td>
        </tr>
    </table>
</body>
</html>',
    text_template = 'Xin chào {{customerName}}, Chào mừng bạn đến với Ticketify - Nền tảng đặt vé sự kiện hàng đầu! Khám phá sự kiện: Tìm kiếm các buổi hòa nhạc, sự kiện thể thao, hội thảo. Đặt vé nhanh chóng: Thanh toán an toàn và nhận vé điện tử ngay. Quản lý dễ dàng: Theo dõi đơn hàng mọi lúc. Truy cập: {{websiteUrl}}',
    updated_at = CURRENT_TIMESTAMP
WHERE template_code = 'WELCOME';

-- Update ORDER_CONFIRMATION Template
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
                        <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px;">✅ Xác nhận đặt vé</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 40px 30px;">
                            <h2 style="margin: 0 0 15px 0; color: #333;">Xin chào {{customerName}},</h2>
                            <p style="margin: 0 0 20px 0; color: #666; font-size: 16px; line-height: 1.6;">
                                Cảm ơn bạn đã đặt vé! Đơn hàng của bạn đã được xác nhận thành công.
                            </p>
                            
                            <!-- Event Info Box -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #f8f9ff 0%, #fff5f7 100%); border-radius: 12px; padding: 25px; margin: 20px 0; border: 2px solid #667eea;">
                                <tr>
                                    <td>
                                        <h3 style="margin: 0 0 15px 0; color: #667eea; font-size: 20px;">🎉 {{eventTitle}}</h3>
                                        <table width="100%" cellpadding="8" cellspacing="0">
                                            <tr>
                                                <td style="color: #666; font-size: 14px; padding: 5px 0;"><strong>📋 Mã đơn hàng:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right; padding: 5px 0;">{{orderNumber}}</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #666; font-size: 14px; padding: 5px 0;"><strong>📅 Ngày đặt:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right; padding: 5px 0;">{{orderDate}}</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #666; font-size: 14px; padding: 5px 0;"><strong>🎫 Ngày sự kiện:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right; padding: 5px 0;">{{eventDate}}</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #666; font-size: 14px; padding: 5px 0;"><strong>📍 Địa điểm:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right; padding: 5px 0;">{{venue}}</td>
                                            </tr>
                                            <tr style="border-top: 2px solid #667eea;">
                                                <td style="color: #667eea; font-size: 16px; font-weight: bold; padding-top: 15px;">💰 Tổng tiền:</td>
                                                <td style="color: #667eea; font-size: 18px; font-weight: bold; text-align: right; padding-top: 15px;">{{totalAmount}} VND</td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                            
                            <p style="margin: 25px 0; padding: 20px; background-color: #fff8e1; border-left: 4px solid #ffc107; border-radius: 4px; color: #856404; font-size: 14px;">
                                ⏳ <strong>Tiếp theo:</strong> Vé điện tử sẽ được gửi đến bạn ngay sau khi thanh toán thành công.
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #e0e0e0;">
                            <p style="margin: 0; color: #666; font-size: 14px;">© 2025 Ticketify</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>',
    updated_at = CURRENT_TIMESTAMP
WHERE template_code = 'ORDER_CONFIRMATION';

-- Update PAYMENT_SUCCESS Template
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
    updated_at = CURRENT_TIMESTAMP
WHERE template_code = 'PAYMENT_SUCCESS';

-- Update EVENT_REMINDER Template
UPDATE email_templates 
SET 
    html_template = '<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0;">
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px 0;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <tr>
                        <td style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 30px; text-align: center;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px;">⏰ Nhắc nhở sự kiện</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 40px 30px;">
                            <h2 style="margin: 0 0 15px 0; color: #333;">Xin chào {{customerName}},</h2>
                            <p style="margin: 0 0 25px 0; color: #666; font-size: 16px; line-height: 1.6;">
                                Sự kiện mà bạn đã đăng ký sắp bắt đầu! Đừng quên chuẩn bị nhé! 🎉
                            </p>
                            
                            <!-- Countdown Box -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #fff5f7 0%, #ffeef0 100%); border: 3px solid #f5576c; border-radius: 12px; padding: 30px; margin: 20px 0; text-align: center;">
                                <tr>
                                    <td>
                                        <p style="margin: 0 0 10px 0; color: #f5576c; font-size: 18px; font-weight: bold;">SỰ KIỆN SẮP DIỄN RA TRONG</p>
                                        <p style="margin: 0; color: #f5576c; font-size: 36px; font-weight: bold;">{{timeUntilEvent}}</p>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Event Details -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8f9ff; border-radius: 8px; padding: 25px; margin: 20px 0;">
                                <tr>
                                    <td>
                                        <h3 style="margin: 0 0 15px 0; color: #f5576c; font-size: 20px;">{{eventTitle}}</h3>
                                        <table width="100%" cellpadding="8" cellspacing="0">
                                            <tr>
                                                <td style="color: #666; font-size: 14px;"><strong>📅 Thời gian:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right;">{{eventDateTime}}</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #666; font-size: 14px;"><strong>📍 Địa điểm:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right;">{{venue}}</td>
                                            </tr>
                                            <tr>
                                                <td colspan="2" style="color: #666; font-size: 14px; padding-top: 10px;">
                                                    <strong>🗺️ Địa chỉ:</strong><br>
                                                    {{venueAddress}}
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Checklist -->
                            <table width="100%" cellpadding="15" cellspacing="0" style="background-color: #e8f5e9; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4caf50;">
                                <tr>
                                    <td>
                                        <p style="margin: 0 0 10px 0; color: #2e7d32; font-weight: bold; font-size: 16px;">✅ Checklist trước khi đi:</p>
                                        <p style="margin: 5px 0; color: #424242; font-size: 14px;">• Kiểm tra vé điện tử hoặc QR code</p>
                                        <p style="margin: 5px 0; color: #424242; font-size: 14px;">• Mang theo giấy tờ tùy thân</p>
                                        <p style="margin: 5px 0; color: #424242; font-size: 14px;">• Đến sớm 30-45 phút</p>
                                        <p style="margin: 5px 0; color: #424242; font-size: 14px;">• Kiểm tra thông tin giao thông và bãi đậu xe</p>
                                    </td>
                                </tr>
                            </table>
                            
                            <p style="margin: 20px 0 0 0; color: #666; font-size: 14px; text-align: center;">
                                Chúng tôi mong được gặp bạn tại sự kiện! 🎊
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #e0e0e0;">
                            <p style="margin: 0; color: #666; font-size: 14px;">© 2025 Ticketify</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>',
    updated_at = CURRENT_TIMESTAMP
WHERE template_code = 'EVENT_REMINDER';

-- Update EVENT_CANCELLED Template
UPDATE email_templates 
SET 
    html_template = '<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0;">
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px 0;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <tr>
                        <td style="background: linear-gradient(135deg, #fc4a1a 0%, #f7b733 100%); padding: 30px; text-align: center;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px;">⚠️ Thông báo hủy sự kiện</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 40px 30px;">
                            <h2 style="margin: 0 0 15px 0; color: #333;">Xin chào {{customerName}},</h2>
                            <p style="margin: 0 0 25px 0; color: #666; font-size: 16px; line-height: 1.6;">
                                Chúng tôi rất tiếc phải thông báo rằng sự kiện <strong>{{eventTitle}}</strong> đã bị hủy.
                            </p>
                            
                            <!-- Cancellation Reason -->
                            <table width="100%" cellpadding="20" cellspacing="0" style="background-color: #fff8e1; border-left: 4px solid #ffc107; border-radius: 8px; margin: 20px 0;">
                                <tr>
                                    <td>
                                        <p style="margin: 0 0 10px 0; color: #856404; font-weight: bold; font-size: 16px;">📋 Lý do hủy:</p>
                                        <p style="margin: 0; color: #666; font-size: 14px; line-height: 1.6;">{{cancellationReason}}</p>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Refund Information -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%); border-radius: 12px; padding: 25px; margin: 20px 0; border: 2px solid #4caf50;">
                                <tr>
                                    <td>
                                        <h3 style="margin: 0 0 15px 0; color: #2e7d32; font-size: 20px;">💰 Thông tin hoàn tiền</h3>
                                        <table width="100%" cellpadding="8" cellspacing="0">
                                            <tr>
                                                <td style="color: #666; font-size: 14px;"><strong>Mã đơn hàng:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right;">{{orderNumber}}</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #666; font-size: 14px;"><strong>Số tiền hoàn lại:</strong></td>
                                                <td style="color: #2e7d32; font-size: 16px; font-weight: bold; text-align: right;">{{refundAmount}} VND</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #666; font-size: 14px;"><strong>Thời gian xử lý:</strong></td>
                                                <td style="color: #333; font-size: 14px; text-align: right;">{{refundProcessingDays}} ngày làm việc</td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                            
                            <table width="100%" cellpadding="15" cellspacing="0" style="background-color: #e3f2fd; border-radius: 8px; margin: 20px 0;">
                                <tr>
                                    <td style="text-align: center;">
                                        <p style="margin: 0; color: #1565c0; font-size: 14px; line-height: 1.6;">
                                            💳 Số tiền sẽ được hoàn lại vào phương thức thanh toán ban đầu của bạn.<br>
                                            Bạn sẽ nhận được thông báo khi giao dịch hoàn tiền hoàn tất.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                            
                            <p style="margin: 25px 0 0 0; color: #666; font-size: 14px; line-height: 1.6; text-align: center;">
                                Chúng tôi xin lỗi vì sự bất tiện này và hy vọng được phục vụ bạn trong tương lai! 🙏
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #e0e0e0;">
                            <p style="margin: 0 0 10px 0; color: #666; font-size: 14px;">© 2025 Ticketify</p>
                            <p style="margin: 0; color: #999; font-size: 12px;">Liên hệ hỗ trợ: support@ticketify.com</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>',
    updated_at = CURRENT_TIMESTAMP
WHERE template_code = 'EVENT_CANCELLED';

-- Verification
SELECT template_code, template_name, updated_at 
FROM email_templates 
WHERE template_code IN ('WELCOME', 'ORDER_CONFIRMATION', 'PAYMENT_SUCCESS', 'EVENT_REMINDER', 'EVENT_CANCELLED')
ORDER BY template_code;

-- TEMPLATE_006: Gửi khi người dùng TỰ HỦY đơn hàng (ORDER_CANCELLED)
INSERT INTO `email_templates`
(`id`, `template_code`, `template_name`, `description`, `template_type`, `category`, `priority`, `language_code`, `subject_template`, `preheader_text`, `html_template`, `text_template`, `required_variables`, `is_active`, `is_default`, `created_at`, `updated_at`)
VALUES
    (
        'TEMPLATE_006',
        'ORDER_CANCELLED',
        'Thông báo hủy đơn hàng',
        'Email thông báo khi người dùng chủ động hủy đơn hàng (trạng thái PENDING).',
        'ORDER_CANCELLED',
        'transactional',
        'MEDIUM',
        'vi',
        'Đơn hàng {{orderId}} của bạn đã được hủy',
        'Đơn hàng {{orderId}} đã được hủy theo yêu cầu của bạn.',
        '<!DOCTYPE html><html lang=\"vi\"><head><meta charset=\"UTF-8\"></head><body style=\"margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;\"><table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #f4f4f4; padding: 20px 0;\"><tr><td align=\"center\"><table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #ffffff; border-radius: 8px; overflow: hidden;\"><tr><td style=\"background: linear-gradient(135deg, #6c757d 0%, #343a40 100%); padding: 30px; text-align: center;\"><h1 style=\"margin: 0; color: #ffffff; font-size: 28px;\">ℹ️ Đã hủy đơn hàng</h1></td></tr><tr><td style=\"padding: 40px 30px;\"><h2 style=\"margin: 0 0 15px 0; color: #333;\">Xin chào {{customerName}},</h2><p style=\"margin: 0 0 25px 0; color: #666; font-size: 16px; line-height: 1.6;\">Đơn hàng <strong>{{orderId}}</strong> của bạn đã được hủy thành công theo yêu cầu.</p><table width=\"100%\" cellpadding=\"20\" cellspacing=\"0\" style=\"background-color: #f8f9fa; border-left: 4px solid #6c757d; border-radius: 8px; margin: 20px 0;\"><tr><td><p style=\"margin: 0 0 10px 0; color: #333; font-weight: bold; font-size: 16px;\">Lý do hủy:</p><p style=\"margin: 0; color: #666; font-size: 14px; line-height: 1.6;\">{{reason}}</p></td></tr></table><p style=\"margin: 25px 0 0 0; color: #666; font-size: 14px; line-height: 1.6; text-align: center;\">Bạn không cần thực hiện thêm thao tác nào. Cảm ơn bạn đã sử dụng dịch vụ của Ticketify.</p></td></tr><tr><td style=\"background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #e0e0e0;\"><p style=\"margin: 0; color: #666; font-size: 14px;\">© 2025 Ticketify</p></td></tr></table></td></tr></table></body></html>',
        'Xin chào {{customerName}}, Đơn hàng {{orderId}} của bạn đã được hủy theo yêu cầu. Lý do: {{reason}}.',
        '[\"customerName\", \"orderId\", \"reason\"]',
        1, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
    );

-- TEMPLATE_007: Gửi khi thanh toán THẤT BẠI (PAYMENT_FAILED)
INSERT INTO `email_templates`
(`id`, `template_code`, `template_name`, `description`, `template_type`, `category`, `priority`, `language_code`, `subject_template`, `preheader_text`, `html_template`, `text_template`, `required_variables`, `is_active`, `is_default`, `created_at`, `updated_at`)
VALUES
    (
        'TEMPLATE_007',
        'PAYMENT_FAILED',
        'Thông báo thanh toán thất bại',
        'Email thông báo khi thanh toán cho đơn hàng bị thất bại.',
        'PAYMENT_FAILED',
        'transactional',
        'HIGH',
        'vi',
        'Thanh toán cho đơn hàng {{orderId}} thất bại',
        'Rất tiếc, thanh toán cho đơn hàng {{orderId}} của bạn không thành công.',
        '<!DOCTYPE html><html lang=\"vi\"><head><meta charset=\"UTF-8\"></head><body style=\"margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;\"><table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #f4f4f4; padding: 20px 0;\"><tr><td align=\"center\"><table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #ffffff; border-radius: 8px; overflow: hidden;\"><tr><td style=\"background: linear-gradient(135deg, #d32f2f 0%, #ff6b6b 100%); padding: 30px; text-align: center;\"><h1 style=\"margin: 0; color: #ffffff; font-size: 28px;\">❌ Thanh toán thất bại</h1></td></tr><tr><td style=\"padding: 40px 30px;\"><h2 style=\"margin: 0 0 15px 0; color: #333;\">Xin chào {{customerName}},</h2><p style=\"margin: 0 0 25px 0; color: #666; font-size: 16px; line-height: 1.6;\">Chúng tôi rất tiếc phải thông báo rằng giao dịch thanh toán cho đơn hàng <strong>{{orderId}}</strong> của bạn đã thất bại.</p><table width=\"100%\" cellpadding=\"20\" cellspacing=\"0\" style=\"background-color: #fff8e1; border-left: 4px solid #d32f2f; border-radius: 8px; margin: 20px 0;\"><tr><td><p style=\"margin: 0 0 10px 0; color: #333; font-weight: bold; font-size: 16px;\">Chi tiết lỗi:</p><p style=\"margin: 0; color: #666; font-size: 14px; line-height: 1.6;\">{{reason}}</p></td></tr></table><p style=\"margin: 25px 0; color: #666; font-size: 16px; text-align: center;\">Vui lòng thử lại hoặc chọn phương thức thanh toán khác.</p><table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"margin: 30px 0;\"><tr><td align=\"center\"><a href=\"{{paymentRetryUrl}}\" style=\"display: inline-block; padding: 16px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 50px; font-size: 16px; font-weight: bold;\">Thử lại thanh toán</a></td></tr></table></td></tr><tr><td style=\"background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #e0e0e0;\"><p style=\"margin: 0; color: #666; font-size: 14px;\">© 2025 Ticketify</p></td></tr></table></td></tr></table></body></html>',
        'Xin chào {{customerName}}, Thanh toán cho đơn hàng {{orderId}} thất bại. Lý do: {{reason}}. Vui lòng thử lại: {{paymentRetryUrl}}',
        '[\"customerName\", \"orderId\", \"reason\", \"paymentRetryUrl\"]',
        1, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
    );

-- TEMPLATE_008: Gửi khi đơn hàng HẾT HẠN (BOOKING_EXPIRED)
INSERT INTO `email_templates`
(`id`, `template_code`, `template_name`, `description`, `template_type`, `category`, `priority`, `language_code`, `subject_template`, `preheader_text`, `html_template`, `text_template`, `required_variables`, `is_active`, `is_default`, `created_at`, `updated_at`)
VALUES
    (
        'TEMPLATE_008',
        'BOOKING_EXPIRED',
        'Đơn hàng đã hết hạn',
        'Email thông báo khi đơn hàng PENDING bị hết hạn thanh toán.',
        'BOOKING_EXPIRED',
        'transactional',
        'MEDIUM',
        'vi',
        'Đơn hàng {{orderId}} đã hết hạn',
        'Rất tiếc, đơn hàng {{orderId}} của bạn đã hết hạn do quá thời gian thanh toán.',
        '<!DOCTYPE html><html lang=\"vi\"><head><meta charset=\"UTF-8\"></head><body style=\"margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;\"><table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #f4f4f4; padding: 20px 0;\"><tr><td align=\"center\"><table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #ffffff; border-radius: 8px; overflow: hidden;\"><tr><td style=\"background: linear-gradient(135deg, #f7b733 0%, #fc4a1a 100%); padding: 30px; text-align: center;\"><h1 style=\"margin: 0; color: #ffffff; font-size: 28px;\">⏳ Đơn hàng đã hết hạn</h1></td></tr><tr><td style=\"padding: 40px 30px;\"><h2 style=\"margin: 0 0 15px 0; color: #333;\">Xin chào {{customerName}},</h2><p style=\"margin: 0 0 25px 0; color: #666; font-size: 16px; line-height: 1.6;\">Đơn hàng <strong>{{orderId}}</strong> của bạn đã hết hạn do quá thời gian giữ vé mà chưa hoàn tất thanh toán.</p><table width=\"100%\" cellpadding=\"20\" cellspacing=\"0\" style=\"background-color: #f8f9fa; border-left: 4px solid #ffc107; border-radius: 8px; margin: 20px 0;\"><tr><td><p style=\"margin: 0; color: #666; font-size: 14px; line-height: 1.6;\">Lý do: {{reason}}<br>Số vé bạn đặt đã được trả về hệ thống.</p></td></tr></table><p style=\"margin: 25px 0; color: #666; font-size: 16px; text-align: center;\">Nếu bạn vẫn muốn mua vé, vui lòng tạo một đơn hàng mới.</p><table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"margin: 30px 0;\"><tr><td align=\"center\"><a href=\"{{websiteUrl}}\" style=\"display: inline-block; padding: 16px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 50px; font-size: 16px; font-weight: bold;\">Quay lại trang chủ</a></td></tr></table></td></tr><tr><td style=\"background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #e0e0e0;\"><p style=\"margin: 0; color: #666; font-size: 14px;\">© 2025 Ticketify</p></td></tr></table></td></tr></table></body></html>',
        'Xin chào {{customerName}}, Đơn hàng {{orderId}} của bạn đã hết hạn. Lý do: {{reason}}. Vui lòng tạo đơn hàng mới nếu bạn vẫn muốn mua vé.',
        '[\"customerName\", \"orderId\", \"reason\", \"websiteUrl\"]',
        1, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
    );
