package server.paymentservice.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
@RequestMapping("/sandbox")
public class WebTestController {

    @GetMapping("/payments")
    public String paymentSandbox() {
        return "payment-form";
    }
}

