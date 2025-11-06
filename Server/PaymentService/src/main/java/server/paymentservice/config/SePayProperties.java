package server.paymentservice.config;

import lombok.Data;
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * SePay Configuration Properties
 * 
 * CHỈ CẦN WEBHOOK API KEY - KHÔNG CẦN EXTERNAL API
 * SePay hoạt động theo mô hình webhook-based:
 * 1. User chuyển khoản vào tài khoản ngân hàng đã liên kết
 * 2. SePay monitor giao dịch và gửi IPN về server
 * 3. Server validate API key và xử lý webhook
 */
@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "sepay")
public class SePayProperties {

    private Webhook webhook = new Webhook();

    @Getter
    @Setter
    public static class Webhook {
        /**
         * API key để xác thực header Authorization: Apikey {key}
         * SePay sẽ gửi key này trong mỗi webhook request
         */
        private String apiKey;

        /**
         * Cho phép bỏ qua xác thực trong môi trường dev
         * PRODUCTION: PHẢI set = false
         */
        private boolean allowMissingApiKey = false;
    }
}


