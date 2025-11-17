package spring.orderservice.service.client;

import spring.orderservice.dto.client.EventSessionResponse;

public interface EventServiceClient {
    EventSessionResponse getEventInfo(String ticketTypeId);
}
