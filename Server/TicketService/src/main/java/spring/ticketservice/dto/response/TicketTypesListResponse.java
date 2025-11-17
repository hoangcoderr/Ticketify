package spring.ticketservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TicketTypesListResponse {
    private List<TicketTypeResponse> ticketTypes;
}