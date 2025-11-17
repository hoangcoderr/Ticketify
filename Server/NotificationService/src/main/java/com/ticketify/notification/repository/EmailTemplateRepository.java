package com.ticketify.notification.repository;

import com.ticketify.notification.constant.TemplateType;
import com.ticketify.notification.entity.EmailTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EmailTemplateRepository extends JpaRepository<EmailTemplate, String> {
    
    Optional<EmailTemplate> findByTemplateCode(String templateCode);
    
    Optional<EmailTemplate> findByTemplateTypeAndIsDefaultTrue(TemplateType templateType);
    
    boolean existsByTemplateCode(String templateCode);
}
