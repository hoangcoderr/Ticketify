package com.ticketify.notification.service;

import com.ticketify.notification.dto.request.BatchCancellationRequest;
import com.ticketify.notification.dto.request.EmailNotificationRequest;
import com.ticketify.notification.dto.response.BatchJobResponse;
import com.ticketify.notification.dto.response.EmailNotificationResponse;

public interface EmailNotificationService {
    
    EmailNotificationResponse sendWelcomeEmail(EmailNotificationRequest request);
    
    EmailNotificationResponse sendOrderConfirmationEmail(EmailNotificationRequest request);
    
    EmailNotificationResponse sendPaymentSuccessEmail(EmailNotificationRequest request);
    
    EmailNotificationResponse sendEventReminderEmail(EmailNotificationRequest request);
    
    EmailNotificationResponse sendEventCancelledEmail(EmailNotificationRequest request);
    
    BatchJobResponse sendEventCancelledBatch(BatchCancellationRequest request);

    EmailNotificationResponse sendOrderCancelledEmail(EmailNotificationRequest request);

    EmailNotificationResponse sendOrderFailedEmail(EmailNotificationRequest request);
    
    EmailNotificationResponse sendPaymentFailedEmail(EmailNotificationRequest request);
    
    EmailNotificationResponse sendBookingExpiredEmail(EmailNotificationRequest request);

    /**
     * Gửi email xác nhận hoàn tiền thành công
     */
    EmailNotificationResponse sendRefundSuccessEmail(EmailNotificationRequest request);
}
