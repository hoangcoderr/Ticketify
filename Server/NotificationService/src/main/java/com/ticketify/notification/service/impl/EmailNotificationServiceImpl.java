package com.ticketify.notification.service.impl;

import com.ticketify.notification.constant.BatchStatus;
import com.ticketify.notification.constant.NotificationStatus;
import com.ticketify.notification.constant.TemplateType;
import com.ticketify.notification.dto.request.BatchCancellationRequest;
import com.ticketify.notification.dto.request.EmailNotificationRequest;
import com.ticketify.notification.dto.response.BatchJobResponse;
import com.ticketify.notification.dto.response.EmailNotificationResponse;
import com.ticketify.notification.entity.EmailBatchJob;
import com.ticketify.notification.entity.EmailNotification;
import com.ticketify.notification.entity.EmailTemplate;
import com.ticketify.notification.repository.EmailBatchJobRepository;
import com.ticketify.notification.repository.EmailNotificationRepository;
import com.ticketify.notification.repository.EmailTemplateRepository;
import com.ticketify.notification.service.EmailNotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ticketify.notification.service.MailSenderService;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailNotificationServiceImpl implements EmailNotificationService {

    private final EmailNotificationRepository notificationRepository;
    private final EmailTemplateRepository templateRepository;
    private final EmailBatchJobRepository batchJobRepository;
    private final ObjectMapper objectMapper;
    private final MailSenderService mailSenderService;

    @Override
    @Transactional
    public EmailNotificationResponse sendWelcomeEmail(EmailNotificationRequest request) {
        return createAndSendNotification(request, TemplateType.WELCOME);
    }

    @Override
    @Transactional
    public EmailNotificationResponse sendOrderConfirmationEmail(EmailNotificationRequest request) {
        return createAndSendNotification(request, TemplateType.ORDER_CONFIRMATION);
    }

    @Override
    @Transactional
    public EmailNotificationResponse sendPaymentSuccessEmail(EmailNotificationRequest request) {
        EmailNotificationResponse response = createAndSendNotification(request, TemplateType.PAYMENT_SUCCESS);
        return response;
    }

    @Override
    @Transactional
    public EmailNotificationResponse sendEventReminderEmail(EmailNotificationRequest request) {
        EmailNotificationResponse response = createAndSendNotification(request, TemplateType.EVENT_REMINDER);
        return response;
    }

    @Override
    @Transactional
    public EmailNotificationResponse sendEventCancelledEmail(EmailNotificationRequest request) {
        return createAndSendNotification(request, TemplateType.EVENT_CANCELLED);
    }

    @Override
    @Transactional
    public BatchJobResponse sendEventCancelledBatch(BatchCancellationRequest request) {
        // Create batch job
        EmailBatchJob batchJob = new EmailBatchJob();
        batchJob.setId("BATCH_" + UUID.randomUUID().toString());
        batchJob.setBatchType("EVENT_CANCELLED");
        batchJob.setEventId(request.getEventId());
        batchJob.setTemplateCode("EVENT_CANCELLED");
        
        Map<String, Object> batchData = new HashMap<>();
        batchData.put("cancellationReason", request.getCancellationReason());
        try {
            batchJob.setBatchData(objectMapper.writeValueAsString(batchData));
        } catch (Exception e) {
            throw new RuntimeException("Failed to serialize batch data", e);
        }
        
        // In a real implementation, you would:
        // 1. Fetch all orders/tickets for this event
        // 2. Create notifications for each recipient
        // 3. Update batch job statistics
        
        batchJob.setRecipientCount(0); // Would be set based on actual recipients
        batchJob.setScheduledNotifications(0);
        batchJob.setStatus(BatchStatus.PENDING);
        
        batchJobRepository.save(batchJob);
        
        BatchJobResponse response = new BatchJobResponse();
        response.setBatchId(batchJob.getId());
        response.setEventId(request.getEventId());
        response.setRecipientCount(batchJob.getRecipientCount());
        response.setScheduledNotifications(batchJob.getScheduledNotifications());
        
        return response;
    }

    private EmailNotificationResponse createAndSendNotification(
            EmailNotificationRequest request, 
            TemplateType templateType) {
        
        // Find template
        EmailTemplate template = templateRepository
                .findByTemplateTypeAndIsDefaultTrue(templateType)
                .orElseThrow(() -> new RuntimeException("Template not found for type: " + templateType));
        
        // Create notification
        EmailNotification notification = new EmailNotification();
        notification.setId("NOTIF_" + UUID.randomUUID().toString());
        notification.setTemplateId(template.getId());
        notification.setTemplateCode(template.getTemplateCode());
        notification.setRecipientEmail(request.getRecipientEmail());
        notification.setRecipientName(request.getRecipientName());
        notification.setUserId(request.getUserId());
        notification.setOrderId(request.getOrderId());
        notification.setEventId(request.getEventId());
        notification.setPaymentId(request.getPaymentId());
        notification.setReminderType(request.getReminderType());
        
        // Render email content with variables
        String subject = renderTemplate(template.getSubjectTemplate(), request.getVariables());
        String htmlBody = renderTemplate(template.getHtmlTemplate(), request.getVariables());
        
        notification.setEmailSubject(subject);
        notification.setEmailHtmlBody(htmlBody);
        notification.setEmailTextBody(template.getTextTemplate());
        try {
            if (request.getVariables() != null) {
                notification.setTemplateVariables(objectMapper.writeValueAsString(request.getVariables()));
            }
            // Handle attachments
            if (request.getAttachments() != null && !request.getAttachments().isEmpty()) {
                notification.setHasAttachments(true);
                notification.setAttachmentCount(request.getAttachments().size());
                notification.setAttachmentInfo(objectMapper.writeValueAsString(request.getAttachments()));
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to serialize JSON fields", e);
        }
        
        notification.setStatus(NotificationStatus.PENDING);
        notification.setScheduledAt(LocalDateTime.now());
        
        // Save notification
        notificationRepository.save(notification);
        
        // Try to send email now
        try {
            mailSenderService.sendHtml(notification.getRecipientEmail(), notification.getEmailSubject(), notification.getEmailHtmlBody());
            notification.setStatus(NotificationStatus.SENT);
            notification.setSentAt(LocalDateTime.now());
            notificationRepository.save(notification);
        } catch (Exception e) {
            notification.setStatus(NotificationStatus.FAILED);
            notification.setErrorCode("MAIL_SEND_ERROR");
            notification.setErrorMessage(e.getMessage());
            notification.setFailedAt(LocalDateTime.now());
            notificationRepository.save(notification);
            log.error("Failed to send email {}: {}", notification.getId(), e.getMessage());
        }
        
        // Update template usage
        template.setUsageCount(template.getUsageCount() + 1);
        template.setLastUsedAt(LocalDateTime.now());
        templateRepository.save(template);
        
        log.info("Created notification {} for recipient {}", notification.getId(), request.getRecipientEmail());
        
        // Build response
        EmailNotificationResponse response = new EmailNotificationResponse();
        response.setNotificationId(notification.getId());
        response.setTemplateCode(notification.getTemplateCode());
        response.setRecipientEmail(notification.getRecipientEmail());
        response.setEmailSubject(notification.getEmailSubject());
        response.setStatus(notification.getStatus().name());
        response.setHasAttachments(notification.getHasAttachments());
        response.setAttachmentCount(notification.getAttachmentCount());
        response.setScheduledAt(notification.getScheduledAt());
        
        return response;
    }

    private String renderTemplate(String template, Map<String, Object> variables) {
        if (template == null || variables == null) {
            return template;
        }
        
        String result = template;
        for (Map.Entry<String, Object> entry : variables.entrySet()) {
            String placeholder = "{{" + entry.getKey() + "}}";
            String value = entry.getValue() != null ? entry.getValue().toString() : "";
            result = result.replace(placeholder, value);
        }
        
        return result;
    }

    @Override
    @Transactional
    public EmailNotificationResponse sendOrderCancelledEmail(EmailNotificationRequest request) {
        log.info("Tạo thông báo [Đơn hàng bị hủy] cho: {}", request.getRecipientEmail());
        // Enum 'ORDER_CANCELLED' này cần được thêm vào DB và TemplateType.java
        return createAndSendNotification(request, TemplateType.ORDER_CANCELLED);
    }

    @Override
    public EmailNotificationResponse sendOrderFailedEmail(EmailNotificationRequest request) {
        return createAndSendNotification(request, TemplateType.ORDER_FAILED);
    }

    @Override
    @Transactional
    public EmailNotificationResponse sendPaymentFailedEmail(EmailNotificationRequest request) {
        log.info("Tạo thông báo [Thanh toán thất bại] cho: {}", request.getRecipientEmail());
        // Enum 'PAYMENT_FAILED' đã có trong DB
        return createAndSendNotification(request, TemplateType.PAYMENT_FAILED);
    }

    @Override
    @Transactional
    public EmailNotificationResponse sendBookingExpiredEmail(EmailNotificationRequest request) {
        log.info("Tạo thông báo [Đơn hàng hết hạn] cho: {}", request.getRecipientEmail());
        // Enum 'BOOKING_EXPIRED' đã có trong DB
        return createAndSendNotification(request, TemplateType.BOOKING_EXPIRED);
    }

    @Override
    @Transactional
    public EmailNotificationResponse sendRefundSuccessEmail(EmailNotificationRequest request) {
        log.info("Tạo thông báo [Hoàn tiền thành công] cho: {}", request.getRecipientEmail());
        return createAndSendNotification(request, TemplateType.REFUND_SUCCESS);
    }
}
