package server.paymentservice.dto.response;

import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class PaginationResponse {
    int currentPage;
    int totalPages;
    long totalItems;
}



