package com.ticketify.notification.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.codec.json.Jackson2JsonDecoder;
import org.springframework.http.codec.json.Jackson2JsonEncoder;
import org.springframework.web.reactive.function.client.ClientRequest;
import org.springframework.web.reactive.function.client.ExchangeStrategies;
import org.springframework.web.reactive.function.client.WebClient;

/**
 * WebClient configuration cho NotificationService.
 * Tất cả calls đến services khác sẽ đi qua API Gateway.
 */
@Configuration
public class WebClientConfig {

    @Value("${app.gateway.base-url:http://localhost:8000}")
    private String gatewayBaseUrl;

    @Bean
    public WebClient.Builder webClientBuilder(ObjectMapper objectMapper) {
        // Cấu hình để WebClient sử dụng Jackson
        ExchangeStrategies strategies = ExchangeStrategies.builder()
                .codecs(configurer -> {
                    configurer.defaultCodecs().jackson2JsonEncoder(
                            new Jackson2JsonEncoder(objectMapper)
                    );
                    configurer.defaultCodecs().jackson2JsonDecoder(
                            new Jackson2JsonDecoder(objectMapper)
                    );
                }).build();

        return WebClient.builder().exchangeStrategies(strategies);
    }

    /**
     * WebClient để gọi các services khác qua API Gateway
     * Sử dụng @Qualifier("gatewayWebClient") khi inject
     */
    @Bean("gatewayWebClient")
    public WebClient gatewayWebClient(@Qualifier("webClientBuilder") WebClient.Builder webClientBuilder) {
        return webClientBuilder
                .baseUrl(gatewayBaseUrl)
                .filter((request, next) -> {
                    // Đánh dấu đây là internal service call
                    // API Gateway yêu cầu cả X-User-Id và X-Internal-Call để bypass authentication
                    var filtered = ClientRequest.from(request)
                            .header("X-Internal-Call", "true")
                            .header("X-User-Id", "SYSTEM") // Giá trị đặc biệt cho internal service calls
                            .build();
                    return next.exchange(filtered);
                })
                .build();
    }
}

