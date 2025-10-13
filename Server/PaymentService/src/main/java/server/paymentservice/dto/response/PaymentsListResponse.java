package server.paymentservice.dto.response;

import lombok.Builder;
import lombok.Value;

import java.util.List;

@Value
@Builder
public class PaymentsListResponse {
    List<PaymentResponse> payments;
    PaginationResponse pagination;
}



