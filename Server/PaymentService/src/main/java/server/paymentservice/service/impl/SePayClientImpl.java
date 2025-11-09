package server.paymentservice.service.impl;
import jakarta.annotation.PostConstruct;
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

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

/**
 * SePay Client Implementation
 * Flow thanh toán:
 * 1. Tạo payment record với reference code (mã đơn hàng)
 * 2. Trả về thông tin tài khoản ngân hàng + QR Code SePay
 * 3. User chuyển khoản với nội dung = reference code
 * 4. SePay monitor tài khoản ngân hàng và phát hiện giao dịch
 * 5. SePay gửi IPN (webhook) về server với thông tin giao dịch
 * 6. Server validate API key, kiểm tra số tiền, cập nhật payment status
 */
@Component
@Slf4j
public class SePayClientImpl implements SePayClient {

    private final SePayProperties sePayProperties;
    
    @Value("${payment.bank.account-type:VA}")
    private String bankAccountType; // REAL hoặc VA
    
    @Value("${payment.bank.account-number}")
    private String bankAccountNumber; // Tài khoản thật
    
    @Value("${payment.bank.va-account-number:SEPDNH65020}")
    private String bankVaAccountNumber; // Tài khoản ảo (VA)
    
    @Value("${payment.bank.name}")
    private String bankName;
    
    @Value("${payment.bank.account-holder}")
    private String bankAccountHolder;
    
    @Value("${payment.bank.bin-code}")
    private String bankBinCode;

    public SePayClientImpl(SePayProperties sePayProperties) {
        this.sePayProperties = sePayProperties;
    }
    
    @PostConstruct
    public void init() {
        String accountToUse = "VA".equalsIgnoreCase(bankAccountType) ? bankVaAccountNumber : bankAccountNumber;
        
        log.info("=".repeat(60));
        log.info("Payment Service - Bank Configuration");
        log.info("=".repeat(60));
        log.info("   - Account Type: {}", bankAccountType);
        log.info("   - Bank: {}", bankName);
        log.info("   - Bank BIN Code: {}", bankBinCode);
        log.info("   - Real Account Number: {}", bankAccountNumber);
        if ("VA".equalsIgnoreCase(bankAccountType)) {
            log.info("   - VA Account Number: {}", bankVaAccountNumber);
        }
        log.info("   - Account Holder: {}", bankAccountHolder);
        log.info("   - Account Used for QR: {}", accountToUse);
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
            
            // Tạo QR Code URL (SePay)
            String qrCodeUrl = generateSePayQRUrl(request.getAmount().intValue(), content);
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
     * Generate SePay QR Code URL
     * 
     * Format: https://qr.sepay.vn/img?acc=SO_TAI_KHOAN&bank=NGAN_HANG&amount=SO_TIEN&des=NOI_DUNG&template=TEMPLATE&download=DOWNLOAD
     * 
     * Parameters:
     * - acc: Số tài khoản ngân hàng (bắt buộc) - Sử dụng VA account nếu type=VA, Real account nếu type=REAL
     * - bank: Code ngân hàng hoặc Short_name (bắt buộc). Ví dụ: OCB, VCB, TCB, etc.
     * - amount: Số tiền cần chuyển
     * - des: Nội dung chuyển khoản
     * - template: Template cho ảnh QR (để trống, "compact" hoặc "qronly")
     * - download: Tải QR về máy (true để tải về, false hoặc không truyền để hiển thị)
     */
    private String generateSePayQRUrl(int amount, String transferContent) {
        try {
            // Xác định account number dựa trên type
            String accountToUse = "VA".equalsIgnoreCase(bankAccountType) 
                    ? bankVaAccountNumber 
                    : bankAccountNumber;
            
            String template = "compact"; // compact, qronly hoặc để trống
            String download = "false"; // false để hiển thị, true để tải về
            
            log.debug("Generating QR URL - Type: {}, Account: {}", bankAccountType, accountToUse);
            
            // URL encode các tham số
            String encodedAccount = URLEncoder.encode(accountToUse, StandardCharsets.UTF_8);
            String encodedBank = URLEncoder.encode(bankName, StandardCharsets.UTF_8);
            String encodedContent = URLEncoder.encode(transferContent, StandardCharsets.UTF_8);
            
            return String.format(
                    "https://qr.sepay.vn/img?acc=%s&bank=%s&amount=%d&des=%s&template=%s&download=%s",
                    encodedAccount,
                    encodedBank,
                    amount,
                    encodedContent,
                    template,
                    download
            );
        } catch (Exception e) {
            log.error("Error generating SePay QR URL: {}", e.getMessage(), e);
            // Fallback: tạo URL không encode nếu có lỗi
            String accountToUse = "VA".equalsIgnoreCase(bankAccountType) 
                    ? bankVaAccountNumber 
                    : bankAccountNumber;
            return String.format(
                    "https://qr.sepay.vn/img?acc=%s&bank=%s&amount=%d&des=%s&template=compact&download=false",
                    accountToUse,
                    bankName,
                    amount,
                    transferContent
            );
        }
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
