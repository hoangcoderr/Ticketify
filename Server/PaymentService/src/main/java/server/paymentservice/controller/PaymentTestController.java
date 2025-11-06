package server.paymentservice.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import server.paymentservice.dto.request.SePayCreateRequest;
import server.paymentservice.dto.response.SePayCreateResponse;
import server.paymentservice.service.SePayClient;

import java.math.BigDecimal;

/**
 * Controller để test Payment UI
 * 
 * Endpoints:
 * - GET  /payment/form        : Hiển thị form test payment
 * - POST /payment/api/create  : API tạo payment (được gọi từ form)
 * - GET  /payment/success     : Trang thanh toán thành công
 * - GET  /payment/cancel      : Trang hủy thanh toán
 */
@Controller
@RequestMapping("/payment")
@RequiredArgsConstructor
@Slf4j
public class PaymentTestController {

    private final SePayClient sePayClient;

    @Value("${payment.bank.account-number}")
    private String bankAccountNumber;

    @Value("${payment.bank.name}")
    private String bankName;

    @Value("${payment.bank.account-holder}")
    private String bankAccountHolder;

    /**
     * Hiển thị form test payment
     * URL: http://localhost:8083/payment/form
     */
    @GetMapping("/form")
    public String showPaymentForm(Model model) {
        log.info("📄 Displaying payment test form");
        
        model.addAttribute("bankAccountNumber", bankAccountNumber);
        model.addAttribute("bankName", bankName);
        model.addAttribute("bankAccountHolder", bankAccountHolder);
        
        return "payment-form"; // Trả về payment-form.html
    }

    /**
     * API tạo payment (được gọi từ form)
     * URL: POST http://localhost:8083/payment/api/create
     */
    @PostMapping("/api/create")
    @ResponseBody
    public SePayCreateResponse createPaymentTest(
            @RequestParam("customerName") String customerName,
            @RequestParam("customerEmail") String customerEmail,
            @RequestParam("amount") BigDecimal amount,
            @RequestParam("description") String description
    ) {
        log.info("=".repeat(60));
        log.info("🧪 TEST - Creating payment");
        log.info("   - Customer: {} ({})", customerName, customerEmail);
        log.info("   - Amount: {} VND", amount);
        log.info("   - Description: {}", description);
        log.info("=".repeat(60));

        // Tạo request
        SePayCreateRequest request = SePayCreateRequest.builder()
                .amount(amount)
                .description(description)
                .referenceCode(generateTestReferenceCode())
                .returnUrl("http://localhost:8083/payment/success")
                .cancelUrl("http://localhost:8083/payment/cancel")
                .build();

        // Gọi service (KHÔNG gọi API SePay thật, chỉ tạo local)
        SePayCreateResponse response = sePayClient.createPayment(request);

        log.info("=".repeat(60));
        log.info("✅ Payment info created:");
        log.info("   - Transaction ID: {}", response.getTransactionId());
        log.info("   - Reference Code: {}", response.getReferenceCode());
        log.info("   - QR Code URL: {}", response.getQrCodeUrl());
        log.info("=".repeat(60));
        log.info("⏳ Waiting for user to transfer money...");
        log.info("📱 User should scan QR code or transfer manually");
        log.info("🔔 SePay will send webhook when payment detected");
        log.info("=".repeat(60));

        return response;
    }

    /**
     * Generate test reference code
     */
    private String generateTestReferenceCode() {
        return "TEST" + System.currentTimeMillis() % 100000000L;
    }

    /**
     * Trang success (sau khi thanh toán thành công)
     */
    @GetMapping("/success")
    public String paymentSuccess(Model model) {
        log.info("✅ User redirected to success page");
        model.addAttribute("message", "Thanh toán thành công! Vui lòng chờ xác nhận từ hệ thống.");
        model.addAttribute("type", "success");
        return "payment-result";
    }

    /**
     * Trang cancel (khi user hủy thanh toán)
     */
    @GetMapping("/cancel")
    public String paymentCancel(Model model) {
        log.warn("⚠️ User cancelled payment");
        model.addAttribute("message", "Đã hủy thanh toán. Vui lòng thử lại.");
        model.addAttribute("type", "cancel");
        return "payment-result";
    }
}