package server.paymentservice.controller;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import server.paymentservice.dto.request.PaymentCreateRequest;
import server.paymentservice.dto.request.SePayCreateRequest;
import server.paymentservice.dto.response.PaymentResponse;
import server.paymentservice.dto.response.SePayCreateResponse;
import server.paymentservice.service.PaymentService;
import server.paymentservice.service.SePayClient;

import java.math.BigDecimal;

@Controller
@RequestMapping("/payment")
@RequiredArgsConstructor
@Slf4j
public class PaymentTestController {

    private final SePayClient sePayClient;
    private final PaymentService paymentService;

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

    @PostMapping("/api/create")
    @ResponseBody
    public PaymentResponse createPaymentTest(
            @RequestParam("customerName") String customerName,
            @RequestParam("customerEmail") String customerEmail,
            @RequestParam("amount") BigDecimal amount,
            @RequestParam("orderId") String orderId,
            @RequestParam("orderNumber") String orderNumber,
            @RequestParam("description") String description,
             HttpServletRequest httpRequest
    ) {
        log.info("=".repeat(60));
        log.info("🔍 REQUEST DEBUG INFO:");
        log.info("   - Remote Address: {}", httpRequest.getRemoteAddr());
        log.info("   - User Agent: {}", httpRequest.getHeader("User-Agent"));
        log.info("   - Referer: {}", httpRequest.getHeader("Referer"));
        log.info("   - Request ID: {}", System.currentTimeMillis());
        log.info("=".repeat(60));
        log.info("🧪 TEST - Creating payment");
        log.info("   - Customer: {} ({})", customerName, customerEmail);
        log.info("   - Amount: {} VND", amount);
        log.info("   - Order Number: {}", orderNumber);
        log.info("   - Description: {}", description);
        log.info("=".repeat(60));
        PaymentCreateRequest paymentCreateRequest = new PaymentCreateRequest();
        paymentCreateRequest.setAmount(amount);
        paymentCreateRequest.setCurrency("VND");
        paymentCreateRequest.setOrderNumber(orderNumber);
        paymentCreateRequest.setDescription(description);
        paymentCreateRequest.setCustomerName(customerName);
        paymentCreateRequest.setCustomerEmail(customerEmail);
        paymentCreateRequest.setPaymentMethod("SEPAY_BANK_TRANSFER");
        paymentCreateRequest.setOrderId(orderId);
        // Tạo payment trong hệ thống

        // Tạo request với orderNumber từ user
//        SePayCreateRequest request = SePayCreateRequest.builder()
//                .amount(amount)
//                .referenceCode(orderNumber)
//                .description(description)
//                .returnUrl("http://localhost:8083/payment/success")
//                .cancelUrl("http://localhost:8083/payment/cancel")
//                .build();

//        SePayCreateResponse response = sePayClient.createPayment(request);


        return paymentService.create(paymentCreateRequest);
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