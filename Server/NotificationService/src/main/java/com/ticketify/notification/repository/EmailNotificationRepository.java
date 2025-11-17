package com.ticketify.notification.repository;

import com.ticketify.notification.constant.NotificationStatus;
import com.ticketify.notification.entity.EmailNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface EmailNotificationRepository extends JpaRepository<EmailNotification, String> {
    
    List<EmailNotification> findByUserId(String userId);
    
    List<EmailNotification> findByOrderId(String orderId);
    
    List<EmailNotification> findByEventId(String eventId);
    
    List<EmailNotification> findByStatus(NotificationStatus status);
    
    List<EmailNotification> findByStatusAndNextRetryAtBefore(NotificationStatus status, LocalDateTime dateTime);
    
    List<EmailNotification> findByBatchId(String batchId);
}
