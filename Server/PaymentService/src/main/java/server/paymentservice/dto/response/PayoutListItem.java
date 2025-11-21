package server.paymentservice.dto.response;

import lombok.Builder;
import lombok.Value;
import server.paymentservice.entity.PayoutStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Value
@Builder
public class PayoutListItem {
    String payoutRequestId;
    String eventId;
    String eventTitle;
    String organizerId;
    String organizerName;
    BigDecimal totalRevenue;
    BigDecimal platformFee;
    BigDecimal netPayoutAmount;
    String currency;
    PayoutStatus status;
    LocalDateTime createdAt;
    LocalDateTime updatedAt;
    LocalDateTime completedAt;
    LocalDateTime failedAt;
    String bankName;
    String bankAccountNumberMasked;
    String bankAccountHolder;
    String adminNote;
}

