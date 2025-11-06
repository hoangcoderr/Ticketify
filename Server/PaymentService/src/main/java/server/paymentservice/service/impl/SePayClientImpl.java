package server.paymentservice.service.impl;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import server.paymentservice.config.SePayProperties;
import server.paymentservice.dto.request.SePayCreateRequest;
import server.paymentservice.dto.request.SePayPayoutRequest;
import server.paymentservice.dto.request.SePayRefundRequest;
import server.paymentservice.dto.response.SePayCreateResponse;
import server.paymentservice.dto.response.SePayPayoutResponse;
import server.paymentservice.dto.response.SePayRefundResponse;
import server.paymentservice.service.SePayClient;

import java.util.UUID;

/**
 * SePay Client Implementation
 * Flow thanh toán:
 * 1. Tạo payment record với reference code (mã đơn hàng)
 * 2. Trả về thông tin tài khoản ngân hàng + QR Code VietQR
 * 3. User chuyển khoản với nội dung = reference code
 * 4. SePay monitor tài khoản ngân hàng và phát hiện giao dịch
 * 5. SePay gửi IPN (webhook) về server với thông tin giao dịch
 * 6. Server validate API key, kiểm tra số tiền, cập nhật payment status
 */
@Component
@Slf4j
public class SePayClientImpl implements SePayClient {

    private final SePayProperties sePayProperties;
    
    @Value("${payment.bank.account-number}")
    private String bankAccountNumber;
    
    @Value("${payment.bank.name}")
    private String bankName;
    
    @Value("${payment.bank.account-holder}")
    private String bankAccountHolder;

    public SePayClientImpl(SePayProperties sePayProperties) {
        this.sePayProperties = sePayProperties;
        log.info("=".repeat(60));
        log.info("=".repeat(60));
        log.info("   - Bank: {}", bankName);
        log.info("   - Account Number: {}", bankAccountNumber);
        log.info("   - Account Holder: {}", bankAccountHolder);
        log.info("   - Webhook API Key: {}", sePayProperties.getWebhook().getApiKey() != null ? "Configured" : "Missing");
        log.info("=".repeat(60));
    }

    /**
     * Tạo payment info - KHÔNG GỌI API EXTERNAL
     * Chỉ tạo thông tin tài khoản + QR Code để user chuyển khoản
     */
    @Override
    public SePayCreateResponse createPayment(SePayCreateRequest request) {
        try {
            String transactionId = generateTransactionId();
            String content = request.getReferenceCode(); // Nội dung chuyển khoản
            
            log.info("Creating payment info for reference: {}", request.getReferenceCode());
            log.info("   - Transaction ID: {}", transactionId);
            log.info("   - Amount: {} VND", request.getAmount());
            log.info("   - Transfer Content: {}", content);

            // Tạo response với thông tin tài khoản
            SePayCreateResponse response = new SePayCreateResponse();
            response.setTransactionId(transactionId);
            response.setReferenceCode(request.getReferenceCode());
            
            // Tạo QR Code URL (VietQR)
            String qrCodeUrl = generateVietQRUrl(request.getAmount().intValue(), content);
            response.setQrCodeUrl(qrCodeUrl);
            
            // Tạo payment URL (optional - link đến trang hướng dẫn)
            String paymentUrl = String.format("/payment/form?ref=%s&amount=%s", 
                    request.getReferenceCode(), 
                    request.getAmount());
            response.setPaymentUrl(paymentUrl);
            
            log.info("Payment info created successfully");
            log.info("   - QR Code: {}", qrCodeUrl);

            return response;

        } catch (Exception e) {
            log.error(" Error creating payment info: {}", e.getMessage(), e);
            throw new RuntimeException("Cannot create payment information", e);
        }
    }
    
    /**
     * Generate Transaction ID (local)
     */
    private String generateTransactionId() {
        return "TXN-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
    }
    
    /**
     * Generate VietQR URL
     * 
     * Format: https://img.vietqr.io/image/{BANK_BIN}-{ACCOUNT_NUMBER}-{TEMPLATE}.png?amount={AMOUNT}&addInfo={CONTENT}&accountName={NAME}
     * 
     * Bank BIN codes:
     * - MB Bank (Ngân hàng Quân Đội): 970422
     * - Vietcombank: 970436
     * - VietinBank: 970415
     * - Techcombank: 970407
     * - ACB: 970416
     */
    private String generateVietQRUrl(int amount, String transferContent) {
        // MB Bank BIN code
        String bankBin = "970436";
        String template = "compact"; // hoặc "print", "compact2"
        
        return String.format(
                "https://img.vietqr.io/image/%s-%s-%s.png?amount=%d&addInfo=%s&accountName=%s",
                bankBin,
                bankAccountNumber,
                template,
                amount,
                transferContent,
                bankAccountHolder.replace(" ", "%20")
        );
    }

    
    /**
     * Tạo refund request
     * Method này chỉ tạo record local để tracking
     */
    @Override
    public SePayRefundResponse createRefund(SePayRefundRequest request) {
        try {
            String refundId = "REF-" + generateTransactionId();
            
            log.info("Creating refund request:");
            log.info("   - Refund ID: {}", refundId);
            log.info("   - Original Transaction: {}", request.getOriginalTransactionId());
            log.info("   - Amount: {} {}", request.getAmount(), request.getCurrency());

            SePayRefundResponse response = new SePayRefundResponse();
            response.setRefundTransactionId(refundId);
            response.setStatus("PENDING");
            response.setMessage("Refund request created. Waiting for bank transfer.");
            
            log.info("Refund request created: {}", refundId);
            log.warn("Manual bank transfer required for refund completion");
            
            return response;

        } catch (Exception e) {
            log.error("Error creating refund request: {}", e.getMessage(), e);
            throw new RuntimeException("Cannot create refund request", e);
        }
    }

    /**
     * Tạo payout request (rút tiền cho organizer)
     * Method này chỉ tạo record local để tracking
     */
    @Override
    public SePayPayoutResponse createPayout(SePayPayoutRequest request) {
        try {
            String payoutId = "PAYOUT-" + generateTransactionId();
            
            log.info("Creating payout request:");
            log.info("   - Payout ID: {}", payoutId);
            log.info("   - Event ID: {}", request.getEventId());
            log.info("   - Amount: {} {}", request.getAmount(), request.getCurrency());
            log.info("   - Target Bank: {} - {}", request.getBankName(), request.getBankAccountNumber());

            SePayPayoutResponse response = new SePayPayoutResponse();
            response.setPayoutTransactionId(payoutId);
            response.setStatus("PROCESSING");
            response.setMessage("Payout request created. Processing bank transfer.");
            
            log.info("Payout request created: {}", payoutId);
            log.warn("Manual bank transfer required for payout completion");
            
            return response;

        } catch (Exception e) {
            log.error("Error creating payout request: {}", e.getMessage(), e);
            throw new RuntimeException("Cannot create payout request", e);
        }
    }
}
