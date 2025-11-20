package server.paymentservice.dto.response;

import lombok.Builder;
import lombok.Value;

import java.util.List;

@Value
@Builder
public class PayoutListResponse {
    List<PayoutListItem> payouts;
    PaginationResponse pagination;
}

