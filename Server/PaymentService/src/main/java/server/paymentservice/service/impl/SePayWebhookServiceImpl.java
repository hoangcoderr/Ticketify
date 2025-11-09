package server.paymentservice.service.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.util.StringUtils;
import server.commonevents.events.evencommon.PaymentFailedEvent;
import server.commonevents.events.evencommon.PaymentSucceededEvent;
import server.paymentservice.config.RabbitMQConfig;
import server.paymentservice.dto.request.SePayWebhookRequest;
import server.paymentservice.entity.PaymentEntity;
import server.paymentservice.entity.PaymentStatus;
import server.paymentservice.repository.PaymentRepository;
import server.paymentservice.service.SePayWebhookResult;
import server.paymentservice.service.SePayWebhookService;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class SePayWebhookServiceImpl implements SePayWebhookService {

    private final PaymentRepository paymentRepository;
    private final RabbitTemplate rabbitTemplate;


    private static final String PAYMENT_SUCCEEDED_ROUTING_KEY = "payment.succeeded";
    private static final String PAYMENT_FAILED_ROUTING_KEY = "payment.failed";
    @Override
    @Transactional // Đảm bảo cập nhật DB và gửi event là một giao dịch
    public SePayWebhookResult handleWebhook(SePayWebhookRequest request, String rawPayload) {
        log.info("Nhận SePay webhook: id={}, referenceCode={}, amount={}, transferType={}",
                request.getId(), request.getReferenceCode(), request.getTransferAmount(), request.getTransferType());

        // --- 1. Tìm Payment Entity tương ứng ---
        Optional<PaymentEntity> paymentOpt = resolvePayment(request, request.getTransferAmount());
        if (paymentOpt.isEmpty()) {
            log.warn("Không tìm thấy payment nào khớp với webhook (id={}, referenceCode={}, code={})",
                    request.getId(), request.getReferenceCode(), request.getCode());
            return SePayWebhookResult.NO_PAYMENT_MATCHED;
        }
        PaymentEntity payment = paymentOpt.get();

        // --- 2. Xử lý Idempotency (Nếu đã xử lý rồi) ---
        if (payment.getStatus() == PaymentStatus.COMPLETED || payment.getStatus() == PaymentStatus.FAILED) {
            log.info("Payment {} đã được xử lý trước đó (status: {}), bỏ qua webhook",
                    payment.getPaymentReference(), payment.getStatus());
            // (Bạn có thể cập nhật rawPayload nếu đây là webhook ID mới)
            if (payment.getSepayRawPayload() == null && request.getId() != null &&
                    !request.getId().equals(payment.getSepayTransactionId())) {
                payment.setSepayRawPayload(rawPayload); // Lưu dữ liệu gốc để kiểm tra
                paymentRepository.save(payment);
            }
            // Trả về kết quả tương ứng
            return (payment.getStatus() == PaymentStatus.COMPLETED) ? SePayWebhookResult.DUPLICATE : SePayWebhookResult.IGNORED_ALREADY_FAILED; // Cần thêm IGNORED_ALREADY_FAILED vào enum
        }

        // --- 3. Xác định kết quả (Thành công hay Thất bại) ---
        // *** GIẢ ĐỊNH: Thất bại nếu transferType không phải 'in' ***
        // *** KIỂM TRA TÀI LIỆU SEPAY ĐỂ BIẾT CHÍNH XÁC ***
        boolean isSuccess = isIncomingTransfer(request.getTransferType());

        if (isSuccess) {
            // --- 3.a Xử lý THÀNH CÔNG ---
            // (Kiểm tra số tiền khớp - tùy chọn nhưng nên có)
            if (request.getTransferAmount() != null && payment.getAmount() != null &&
                    request.getTransferAmount().compareTo(payment.getAmount()) != 0) {
                log.warn("Sai lệch số tiền cho payment {}: mong đợi {}, nhận được {}", payment.getPaymentReference(),
                        payment.getAmount(), request.getTransferAmount());
                // Quyết định: thất bại hoặc đánh dấu cần điều tra
                payment.setStatus(PaymentStatus.FAILED); // Đánh dấu FAILED cho an toàn
                payment.setFailedAt(LocalDateTime.now());
                paymentRepository.save(payment);
                // Có thể gửi một sự kiện 'AmountMismatchEvent' riêng
                return SePayWebhookResult.AMOUNT_MISMATCH; // Hoặc FAILED
            }

            // Cập nhật DB thành công
            updatePaymentWithWebhook(payment, request, rawPayload, request.getTransferAmount(), PaymentStatus.COMPLETED);
            log.info("Payment {} đã được đánh dấu COMPLETED", payment.getPaymentReference());

            // Gửi sự kiện thành công
            PaymentSucceededEvent event = PaymentSucceededEvent.builder()
                    .orderId(payment.getOrderId())
                    .paymentMethod("SEPAY") // Hoặc lấy từ payment.getPaymentMethod() nếu có
                    .transactionId(String.valueOf(payment.getSepayTransactionId())) // ID giao dịch từ webhook
                    .amountPaid(payment.getSepayTransferAmount()) // Số tiền thực nhận từ webhook
                    .paidAt(payment.getCompletedAt().toInstant(ZoneOffset.UTC)) // Thời điểm hoàn thành
                    .build();
            publishEventAfterCommit(PAYMENT_SUCCEEDED_ROUTING_KEY, event);

            return SePayWebhookResult.PROCESSED;

        } else {
            // --- 3.b Xử lý THẤT BẠI ---
            log.warn("Webhook báo hiệu thanh toán thất bại cho payment {}. Type: {}",
                    payment.getPaymentReference(), request.getTransferType());

            // Cập nhật DB thất bại
            updatePaymentWithWebhook(payment, request, rawPayload, request.getTransferAmount(), PaymentStatus.FAILED);
            log.info("Payment {} đã được đánh dấu FAILED", payment.getPaymentReference());

            // Gửi sự kiện thất bại
            PaymentFailedEvent event = PaymentFailedEvent.builder()
                    .orderId(payment.getOrderId())
                    // Lấy lý do từ webhook nếu có, nếu không thì dùng mặc định
                    .reason(StringUtils.hasText(request.getDescription()) ? request.getDescription() : "Thanh toán thất bại qua SePay webhook")
                    .failedAt(Instant.now()) // Dùng thời điểm hiện tại làm thời điểm thất bại
                    .build();
            publishEventAfterCommit(PAYMENT_FAILED_ROUTING_KEY, event);

            return SePayWebhookResult.PROCESSED_FAILURE; // Cần thêm giá trị này vào enum SePayWebhookResult
        }
    }

    private void publishEventAfterCommit(String routingKey, Object event) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                try {
                    String exchange = RabbitMQConfig.PAYMENT_EXCHANGE_NAME;
                    log.info("Transaction commited. Publishing event [{}] to exchange [{}]: {}",
                            routingKey, exchange, event);
                    rabbitTemplate.convertAndSend(exchange, routingKey, event);
                } catch (Exception e) {
                    log.error("LỖI: Không thể gửi sự kiện {} sau khi commit: {}",
                            routingKey, e.getMessage());
                }
            }
        });
    }

    private Optional<PaymentEntity> resolvePayment(SePayWebhookRequest request, BigDecimal amount) {
        log.info("Resolving payment:");
        log.info("   - Webhook ID: {}", request.getId());
        log.info("   - Reference Code (bank txn): {}", request.getReferenceCode());
        log.info("   - Content (user input): {}", request.getContent());
        log.info("   - Amount: {}", amount);

        // 1. TÌM THEO CONTENT (nội dung chuyển khoản - QUAN TRỌNG NHẤT)
        if (StringUtils.hasText(request.getContent())) {
            log.info("Searching by content: {}", request.getContent());
            Optional<PaymentEntity> byContent = findByOrderNumberInContent(request.getContent(), amount);
            if (byContent.isPresent()) {
                log.info("Found payment by content: {}", byContent.get().getPaymentReference());
                return byContent;
            }
        }

        // 2. TÌM THEO REFERENCE CODE (mã giao dịch ngân hàng)
        // Chỉ dùng nếu đã lưu vào DB từ webhook trước đó
        if (StringUtils.hasText(request.getReferenceCode())) {
            log.info("Searching by referenceCode: {}", request.getReferenceCode());
            Optional<PaymentEntity> byReference = paymentRepository.findBySepayReferenceCode(request.getReferenceCode());
            if (byReference.isPresent()) {
                log.info("Found payment by referenceCode: {}", byReference.get().getPaymentReference());
                return byReference;
            }
        }

        // 3. TÌM THEO SEPAY TRANSACTION ID (nếu có từ webhook trước)
        if (request.getId() != null) {
            String sepayTxnId = String.valueOf(request.getId());
            log.info("Searching by SePay transaction ID: {}", sepayTxnId);
            Optional<PaymentEntity> byId = paymentRepository.findBySepayTransactionId(sepayTxnId);
            if (byId.isPresent()) {
                log.info("Found payment by SePay ID: {}", byId.get().getPaymentReference());
                return byId;
            }
        }

        log.warn("Payment not found with any criteria");
        return Optional.empty();
    }

    private Optional<PaymentEntity> findByOrderNumberInContent(String content, BigDecimal amount) {
        // Normalize content để loại bỏ ký tự đặc biệt và khoảng trắng
        String normalizedContent = normalizeToken(content);
        if (!StringUtils.hasText(normalizedContent)) {
            log.warn("Content sau khi normalize rỗng: {}", content);
            return Optional.empty();
        }

        log.info("Normalized content: {}", normalizedContent);

        // 1. TÌM THEO CONTAINS VỚI AMOUNT (nếu có amount)
        // Ưu tiên tìm payments có order number được chứa trong content và amount khớp
        if (amount != null) {
            List<PaymentEntity> byContainsAndAmount = paymentRepository
                    .findPaymentsWithOrderNumberContainedInContentAndAmount(normalizedContent, amount);
            
            if (!byContainsAndAmount.isEmpty()) {
                // Ưu tiên payment đang pending
                Optional<PaymentEntity> pending = byContainsAndAmount.stream()
                        .filter(p -> p.getStatus() == PaymentStatus.PENDING)
                        .findFirst();
                if (pending.isPresent()) {
                    log.info("Found payment by contains (with amount, pending): {}", pending.get().getPaymentReference());
                    return pending;
                }
                // Nếu không có pending, lấy payment đầu tiên
                log.info("Found payment by contains (with amount): {}", byContainsAndAmount.get(0).getPaymentReference());
                return Optional.of(byContainsAndAmount.get(0));
            }

            // Fallback: Tìm exact match với amount
            Optional<PaymentEntity> byOrderAndAmount = paymentRepository.findByNormalizedOrderNumberAndAmount(normalizedContent, amount);
            if (byOrderAndAmount.isPresent()) {
                log.info("Found payment by exact match (with amount): {}", byOrderAndAmount.get().getPaymentReference());
                return byOrderAndAmount;
            }
            
            Optional<PaymentEntity> byRawOrderAndAmount = paymentRepository.findByOrderNumberAndAmount(content, amount);
            if (byRawOrderAndAmount.isPresent()) {
                log.info("Found payment by raw order number (with amount): {}", byRawOrderAndAmount.get().getPaymentReference());
                return byRawOrderAndAmount;
            }
        }

        // 2. TÌM THEO CONTAINS KHÔNG CẦN AMOUNT
        // Tìm payments có order number được chứa trong content
        List<PaymentEntity> byContains = paymentRepository
                .findPaymentsWithOrderNumberContainedInContent(normalizedContent);
        
        if (!byContains.isEmpty()) {
            // Ưu tiên payment đang pending
            Optional<PaymentEntity> pending = byContains.stream()
                    .filter(p -> p.getStatus() == PaymentStatus.PENDING)
                    .findFirst();
            if (pending.isPresent()) {
                log.info("Found payment by contains (pending): {}", pending.get().getPaymentReference());
                return pending;
            }
            // Nếu không có pending, lấy payment đầu tiên
            log.info("Found payment by contains: {}", byContains.get(0).getPaymentReference());
            return Optional.of(byContains.get(0));
        }

        // 3. FALLBACK: Tìm exact match (giữ nguyên logic cũ để backward compatibility)
        Optional<PaymentEntity> byNormalized = paymentRepository.findByNormalizedOrderNumber(normalizedContent);
        if (byNormalized.isPresent()) {
            log.info("Found payment by exact normalized match: {}", byNormalized.get().getPaymentReference());
            return byNormalized;
        }

        Optional<PaymentEntity> byOrderNumber = paymentRepository.findByOrderNumber(content);
        if (byOrderNumber.isPresent()) {
            log.info("Found payment by exact order number: {}", byOrderNumber.get().getPaymentReference());
            return byOrderNumber;
        }

        Optional<PaymentEntity> byPaymentReference = paymentRepository.findByPaymentReference(normalizedContent);
        if (byPaymentReference.isPresent()) {
            log.info("Found payment by payment reference: {}", byPaymentReference.get().getPaymentReference());
            return byPaymentReference;
        }

        log.warn("No payment found for content: {} (normalized: {})", content, normalizedContent);
        return Optional.empty();
    }

    private String normalizeToken(String value) {
        if (!StringUtils.hasText(value)) {
            return "";
        }
        String normalized = Normalizer.normalize(value, Normalizer.Form.NFD);
        return normalized.replaceAll("[^A-Za-z0-9]", "").toUpperCase();
    }

    private boolean isIncomingTransfer(String transferType) {
        return StringUtils.hasText(transferType) && "in".equalsIgnoreCase(transferType);
    }

    private void updatePaymentWithWebhook(PaymentEntity payment, SePayWebhookRequest request, String rawPayload, BigDecimal amount, PaymentStatus newStatus) {
        payment.setStatus(newStatus);
        if (StringUtils.hasText(request.getReferenceCode())) {
            payment.setSepayReferenceCode(request.getReferenceCode());
        }
        if (request.getId() != null) {
            payment.setSepayTransactionId(String.valueOf(request.getId()));
        }
        payment.setSepayTransferAmount(amount);
        payment.setSepayGateway(request.getGateway());
        payment.setSepayTransferType(request.getTransferType());
        payment.setSepayCode(request.getCode());
        payment.setSepayAccountNumber(request.getAccountNumber());
        payment.setSepaySubAccount(request.getSubAccount());
        payment.setSepayAccumulated(request.getAccumulated());
        payment.setSepayStatus(resolveStatus(request.getTransferType()));
        payment.setSepayContent(request.getContent());
        payment.setSepayDescription(request.getDescription());
        payment.setSepayRawPayload(rawPayload);
        payment.setSepayTransactionDate(parseDate(request.getTransactionDate()));
        LocalDateTime now = LocalDateTime.now();
        payment.setUpdatedAt(now);
        if (newStatus == PaymentStatus.COMPLETED) {
            payment.setCompletedAt(now);
            payment.setFailedAt(null); // Đảm bảo failedAt là null
        } else if (newStatus == PaymentStatus.FAILED) {
            payment.setFailedAt(now);
            payment.setCompletedAt(null); // Đảm bảo completedAt là null
        }

        paymentRepository.save(payment); // Lưu thay đổi vào DB
    }

    private String resolveReferenceCode(SePayWebhookRequest request, PaymentEntity payment) {
        if (StringUtils.hasText(request.getReferenceCode())) {
            return request.getReferenceCode();
        }
        if (StringUtils.hasText(request.getCode())) {
            return request.getCode();
        }
        return payment.getPaymentReference();
    }

    private String resolveStatus(String transferType) {
        if (!StringUtils.hasText(transferType)) {
            return "UNKNOWN";
        }
        return "in".equalsIgnoreCase(transferType) ? "PAID" : transferType.toUpperCase();
    }

    private LocalDateTime parseDate(String value) {
        if (value == null) {
            return null;
        }
        try {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
            return LocalDateTime.parse(value, formatter);
        } catch (Exception ex) {
            log.warn("Cannot parse transactionDate '{}': {}", value, ex.getMessage());
            return null;
        }
    }
}


