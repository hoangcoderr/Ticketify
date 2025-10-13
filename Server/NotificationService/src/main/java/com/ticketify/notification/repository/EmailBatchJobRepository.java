package com.ticketify.notification.repository;

import com.ticketify.notification.entity.EmailBatchJob;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EmailBatchJobRepository extends JpaRepository<EmailBatchJob, String> {
    
    List<EmailBatchJob> findByEventId(String eventId);
}
