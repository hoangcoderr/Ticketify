package com.ticketify.notification.controller;

import com.ticketify.notification.dto.request.BatchCancellationRequest;
import com.ticketify.notification.dto.request.EmailNotificationRequest;
import com.ticketify.notification.dto.response.BaseResponse;
import com.ticketify.notification.dto.response.BatchJobResponse;
import com.ticketify.notification.dto.response.EmailNotificationResponse;
import com.ticketify.notification.dto.response.ResponseFactory;
import com.ticketify.notification.service.EmailNotificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications/emails")
@RequiredArgsConstructor
public class NotificationController {

    private final EmailNotificationService emailNotificationService;

    /**
     * POST /api/notifications/emails/welcome
     * Send welcome email to new user
     */
    @PostMapping("/welcome")
    public ResponseEntity<BaseResponse<EmailNotificationResponse>> sendWelcomeEmail(
            @Valid @RequestBody EmailNotificationRequest request) {
        
        EmailNotificationResponse response = emailNotificationService.sendWelcomeEmail(request);
        return ResponseFactory.okWithMessage(response, "Welcome email sent successfully");
    }

    /**
     * POST /api/notifications/emails/order-confirmation
     * Send order confirmation email
     */
    @PostMapping("/order-confirmation")
    public ResponseEntity<BaseResponse<EmailNotificationResponse>> sendOrderConfirmationEmail(
            @Valid @RequestBody EmailNotificationRequest request) {
        
        EmailNotificationResponse response = emailNotificationService.sendOrderConfirmationEmail(request);
        return ResponseFactory.okWithMessage(response, "Order confirmation email sent successfully");
    }

    /**
     * POST /api/notifications/emails/payment-success
     * Send payment success email with e-ticket and QR code
     */
    @PostMapping("/payment-success")
    public ResponseEntity<BaseResponse<EmailNotificationResponse>> sendPaymentSuccessEmail(
            @Valid @RequestBody EmailNotificationRequest request) {
        
        EmailNotificationResponse response = emailNotificationService.sendPaymentSuccessEmail(request);
        return ResponseFactory.okWithMessage(response, "E-ticket email sent successfully");
    }

    /**
     * POST /api/notifications/emails/event-reminder
     * Send event reminder email (24H or 1H before event)
     */
    @PostMapping("/event-reminder")
    public ResponseEntity<BaseResponse<EmailNotificationResponse>> sendEventReminderEmail(
            @Valid @RequestBody EmailNotificationRequest request) {
        
        EmailNotificationResponse response = emailNotificationService.sendEventReminderEmail(request);
        return ResponseFactory.okWithMessage(response, "Event reminder email sent successfully");
    }

    /**
     * POST /api/notifications/emails/event-cancelled
     * Send event cancellation email to single recipient
     */
    @PostMapping("/event-cancelled")
    public ResponseEntity<BaseResponse<EmailNotificationResponse>> sendEventCancelledEmail(
            @Valid @RequestBody EmailNotificationRequest request) {
        
        EmailNotificationResponse response = emailNotificationService.sendEventCancelledEmail(request);
        return ResponseFactory.okWithMessage(response, "Event cancellation email sent successfully");
    }

    /**
     * POST /api/notifications/emails/event-cancelled/batch
     * Send event cancellation emails to all ticket holders
     */
    @PostMapping("/event-cancelled/batch")
    public ResponseEntity<BaseResponse<BatchJobResponse>> sendEventCancelledBatch(
            @Valid @RequestBody BatchCancellationRequest request) {
        
        BatchJobResponse response = emailNotificationService.sendEventCancelledBatch(request);
        return ResponseFactory.okWithMessage(response, "Batch cancellation emails scheduled");
    }
}
