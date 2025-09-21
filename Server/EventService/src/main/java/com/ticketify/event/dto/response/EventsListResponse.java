package com.ticketify.event.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EventsListResponse {
    private List<EventResponse> events;
    private PaginationResponse pagination;
}