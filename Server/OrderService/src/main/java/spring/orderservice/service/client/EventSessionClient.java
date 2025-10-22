package spring.orderservice.service.client;

import spring.orderservice.dto.client.EventSessionResponse;

public interface EventSessionClient {
    EventSessionResponse getEventSessionDetails(String sessionId);
}