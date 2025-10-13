package spring.ticketservice.util;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;
import spring.ticketservice.entity.TicketEntity;
import spring.ticketservice.exception.QrCodeGenerationException;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@Component
public class QrPayloadBuilder {

    private static final DateTimeFormatter ISO_FORMAT = DateTimeFormatter.ISO_LOCAL_DATE_TIME;
    private final ObjectMapper objectMapper;

    public QrPayloadBuilder(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public String build(TicketEntity ticket) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("ticketId", ticket.getId());
        payload.put("eventId", ticket.getEventId());
        payload.put("sessionId", ticket.getSessionId());
        payload.put("issuedAt", LocalDateTime.now().format(ISO_FORMAT));
        payload.put("nonce", UUID.randomUUID().toString());

        try {
            return objectMapper.writeValueAsString(payload);
        } catch (JsonProcessingException ex) {
            throw new QrCodeGenerationException();
        }
    }
}