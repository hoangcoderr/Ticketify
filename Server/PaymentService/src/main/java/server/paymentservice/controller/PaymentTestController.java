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

    @GetMapping("/form")
    public String showPaymentForm(Model model) {
        log.info("📄 Displaying payment test form");

        model.addAttribute("bankAccountNumber", bankAccountNumber);
        model.addAttribute("bankName", bankName);
        model.addAttribute("bankAccountHolder", bankAccountHolder);

        return "payment-form";
    }

    /**
     * API tạo payment (TEST MODE)
     *
     * ⚠️ CHÚ Ý: orderNumber phải là mã ĐÃ TỒN TẠI trong order_service
     * Nếu test thủ công, cần tạo order trước hoặc dùng orderNumber có sẵn
     */
    @PostMapping("/api/create")
    @ResponseBody
    public SePayCreateResponse createPaymentTest(
            @RequestParam("customerName") String customerName,
            @RequestParam("customerEmail") String customerEmail,
            @RequestParam("amount") BigDecimal amount,
            @RequestParam("orderNumber") String orderNumber, // ⚠️ User nhập thủ công
            @RequestParam("description") String description
    ) {
        log.info("=".repeat(60));
        log.info("🧪 TEST - Creating payment");
        log.info("   - Customer: {} ({})", customerName, customerEmail);
        log.info("   - Amount: {} VND", amount);
        log.info("   - Order Number: {}", orderNumber);
        log.info("   - Description: {}", description);
        log.info("=".repeat(60));

        // Tạo request với orderNumber từ user
        SePayCreateRequest request = SePayCreateRequest.builder()
                .amount(amount)
                .referenceCode(orderNumber) // ✅ Dùng orderNumber từ form
                .description(description)
                .returnUrl("http://localhost:8083/payment/success")
                .cancelUrl("http://localhost:8083/payment/cancel")
                .build();

        SePayCreateResponse response = sePayClient.createPayment(request);

        log.info("=".repeat(60));
        log.info("✅ Payment info created:");
        log.info("   - Transaction ID: {}", response.getTransactionId());
        log.info("   - Reference Code: {}", response.getReferenceCode());
        log.info("   - QR Code URL: {}", response.getQrCodeUrl());
        log.info("=".repeat(60));
        log.info("⏳ Waiting for user to transfer money...");
        log.info("📱 User must include '{}' in transfer content", orderNumber);
        log.info("   Example: '{}'", orderNumber);
        log.info("🔔 SePay will send webhook when payment detected");
        log.info("=".repeat(60));

        return response;
    }

    @GetMapping("/success")
    public String paymentSuccess(Model model) {
        log.info("✅ User redirected to success page");
        model.addAttribute("message", "Thanh toán thành công! Vui lòng chờ xác nhận từ hệ thống.");
        model.addAttribute("type", "success");
        return "payment-result";
    }

    @GetMapping("/cancel")
    public String paymentCancel(Model model) {
        log.warn("⚠️ User cancelled payment");
        model.addAttribute("message", "Đã hủy thanh toán. Vui lòng thử lại.");
        model.addAttribute("type", "cancel");
        return "payment-result";
    }
}