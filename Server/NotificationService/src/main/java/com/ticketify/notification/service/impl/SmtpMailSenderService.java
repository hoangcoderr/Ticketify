package com.ticketify.notification.service.impl;

import com.ticketify.notification.service.MailSenderService;
import jakarta.mail.internet.MimeMessage;
import jakarta.mail.util.ByteArrayDataSource;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class SmtpMailSenderService implements MailSenderService {

    private final JavaMailSender mailSender;

    @Value("${mail.from:${spring.mail.username:}}")
    private String fromAddress;

    @Override
    public void sendHtml(String to, String subject, String htmlBody) throws Exception {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        if (fromAddress != null && !fromAddress.isBlank()) {
            helper.setFrom(fromAddress);
        }
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlBody, true);
        mailSender.send(message);
        log.info("Sent email to {} with subject '{}'", to, subject);
    }

    @Override
    public void sendHtmlWithEmbeddedImages(String to, String subject, String htmlBody, Map<String, byte[]> embeddedImages) throws Exception {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        if (fromAddress != null && !fromAddress.isBlank()) {
            helper.setFrom(fromAddress);
        }
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlBody, true);
        
        // Embed images với CID
        if (embeddedImages != null && !embeddedImages.isEmpty()) {
            log.info("Embedding {} images into email", embeddedImages.size());
            for (Map.Entry<String, byte[]> entry : embeddedImages.entrySet()) {
                String cid = entry.getKey();
                byte[] imageBytes = entry.getValue();
                helper.addInline(cid, new ByteArrayDataSource(imageBytes, "image/png"));
                log.debug("Embedded image with CID: {} (size: {} bytes)", cid, imageBytes.length);
            }
        }
        
        mailSender.send(message);
        log.info("Sent email with embedded images to {} with subject '{}'", to, subject);
    }
}
