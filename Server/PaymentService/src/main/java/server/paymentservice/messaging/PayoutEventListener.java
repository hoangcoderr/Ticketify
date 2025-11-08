package server.paymentservice.messaging;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import server.commonevents.events.evencommon.PayoutRequestCreatedEvent;
import server.paymentservice.config.RabbitMQConfig;
import server.paymentservice.dto.request.SePayPayoutRequest;
import server.paymentservice.dto.response.SePayPayoutResponse;
import server.paymentservice.entity.PayoutRequestEntity;
import server.paymentservice.entity.PayoutStatus;
import server.paymentservice.repository.PayoutRequestRepository;
import server.paymentservice.service.SePayClient;

import java.util.Map;

/**
 * Listener nội bộ trong PaymentService để xử lý PayoutRequestCreatedEvent
 * Nhiệm vụ: Gọi SePay API để tạo giao dịch rút tiền
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class PayoutEventListener {

    private final PayoutRequestRepository payoutRequestRepository;
    private final SePayClient sePayClient;
    private final ObjectMapper objectMapper;

    /**
     * Lắng nghe PayoutRequestCreatedEvent (nội bộ PaymentService)
     * Gọi SePay API createPayout để thực hiện chuyển tiền
     */
    @RabbitListener(queues = RabbitMQConfig.PAYOUT_REQUEST_CREATED_QUEUE)
    @Transactional
    public void handlePayoutRequestCreated(PayoutRequestCreatedEvent event) {
        log.info("Received PayoutRequestCreatedEvent for payoutRequestId: {}, eventId: {}, amount: {} {}",
                event.getPayoutRequestId(), event.getEventId(), 
                event.getNetPayoutAmount(), event.getCurrency());

        try {
            // 1. Tìm PayoutRequest entity
            PayoutRequestEntity payoutRequest = payoutRequestRepository
                    .findByPayoutRequestId(event.getPayoutRequestId())
                    .orElseThrow(() -> {
                        log.error("PayoutRequest not found: {}", event.getPayoutRequestId());
                        return new RuntimeException("Payout request not found: " + event.getPayoutRequestId());
                    });

            // 2. Parse bank info từ JSON
            Map<String, String> bankInfo;
            try {
                bankInfo = objectMapper.readValue(
                        event.getBankAccountInfo(), 
                        new TypeReference<Map<String, String>>() {}
                );
            } catch (Exception e) {
                log.error("Failed to parse bank info JSON: {}", event.getBankAccountInfo(), e);
                throw new RuntimeException("Invalid bank account info format", e);
            }

            // 3. Tạo request cho SePay
            SePayPayoutRequest sePayRequest = SePayPayoutRequest.builder()
                    .payoutReferenceCode(event.getPayoutRequestId())
                    .amount(event.getNetPayoutAmount())
                    .currency(event.getCurrency())
                    .bankName(bankInfo.get("bankName"))
                    .bankAccountNumber(bankInfo.get("bankAccountNumber"))
                    .bankAccountHolder(bankInfo.get("bankAccountHolder"))
                    .description("Rút tiền từ sự kiện - Event ID: " + event.getEventId())
                    .recipientEmail(event.getOrganizerEmail())
                    .eventId(event.getEventId())
                    .build();

            // 4. Gọi SePay API
            SePayPayoutResponse sePayResponse = sePayClient.createPayout(sePayRequest);

            // 5. Cập nhật PayoutRequest với thông tin từ SePay
            payoutRequest.setSepayPayoutTransactionId(sePayResponse.getPayoutTransactionId());
            payoutRequest.setSepayStatus(sePayResponse.getStatus());
            payoutRequest.setStatus(PayoutStatus.PROCESSING);
            
            // Lưu raw payload để debug
            try {
                payoutRequest.setSepayRawPayload(objectMapper.writeValueAsString(sePayResponse));
            } catch (Exception e) {
                log.warn("Failed to serialize SePay response", e);
            }
            
            payoutRequestRepository.save(payoutRequest);

            log.info("SePay payout created successfully. PayoutRequestId: {}, SePay TxnId: {}, Status: {}",
                    payoutRequest.getPayoutRequestId(), 
                    sePayResponse.getPayoutTransactionId(), 
                    sePayResponse.getStatus());

        } catch (Exception e) {
            log.error("Failed to process PayoutRequestCreatedEvent for payoutRequestId: {}, eventId: {}",
                    event.getPayoutRequestId(), event.getEventId(), e);

            // Cập nhật status=FAILED nếu gọi SePay thất bại
            payoutRequestRepository.findByPayoutRequestId(event.getPayoutRequestId())
                    .ifPresent(pr -> {
                        pr.setStatus(PayoutStatus.FAILED);
                        pr.setFailedAt(java.time.LocalDateTime.now());
                        pr.setFailureReason("Lỗi khi gọi SePay API: " + e.getMessage());
                        payoutRequestRepository.save(pr);
                    });

            throw new RuntimeException("Failed to process PayoutRequestCreatedEvent", e);
        }
    }
}
