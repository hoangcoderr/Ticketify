package com.ticketify.notification.service;

import java.util.Map;

public interface MailSenderService {
    void sendHtml(String to, String subject, String htmlBody) throws Exception;
    
    /**
     * Gửi email HTML với embedded images (CID)
     * @param to Email người nhận
     * @param subject Tiêu đề email
     * @param htmlBody Nội dung HTML (có thể chứa cid:xxx references)
     * @param embeddedImages Map<CID, byte[]> - Map của Content-ID và image bytes
     */
    void sendHtmlWithEmbeddedImages(String to, String subject, String htmlBody, Map<String, byte[]> embeddedImages) throws Exception;
}
