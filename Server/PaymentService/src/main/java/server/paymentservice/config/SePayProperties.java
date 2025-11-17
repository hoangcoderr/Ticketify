package server.paymentservice.config;

import lombok.Data;
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "sepay")
public class SePayProperties {

    private Webhook webhook = new Webhook();
    private Api api = new Api();
    @Getter
    @Setter
    public static class Webhook {
        /**
         * API key dùng để xác thực header Authorization: Apikey {key}
         */
        private String apiKey;

        /**
         * Cho phép bỏ qua xác thực khi để trống API key trong môi trường dev.
         */
        private boolean allowMissingApiKey = false;
    }

    @Data
    public static class Api {
        private String baseUrl;
        private String key;
    }
}


