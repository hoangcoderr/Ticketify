package com.ticketify.notification.service;

public interface MailSenderService {
    void sendHtml(String to, String subject, String htmlBody) throws Exception;
}
