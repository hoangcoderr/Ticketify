package spring.orderservice.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.codec.json.Jackson2JsonDecoder;
import org.springframework.http.codec.json.Jackson2JsonEncoder;
import org.springframework.web.reactive.function.client.ClientRequest;
import org.springframework.web.reactive.function.client.ExchangeStrategies;
import org.springframework.web.reactive.function.client.WebClient;

/**
 * WebClient configuration cho OrderService.
 * Tất cả calls đến services khác sẽ đi qua API Gateway.
 */
@Configuration
public class WebClientConfig {

    @Value("${app.gateway.base-url:http://api-gateway}")
    private String gatewayBaseUrl;

    @Bean
    // KHÔNG dùng @LoadBalanced vì OrderService gọi trực tiếp đến API Gateway (URL cố định)
    // LoadBalancer chỉ cần khi Gateway gọi đến các services khác
    public WebClient.Builder webClientBuilder(ObjectMapper objectMapper) {
        // Cấu hình để WebClient sử dụng Jackson
        // để xử lý chính xác các kiểu dữ liệu như LocalDateTime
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
     * WebClient cho tất cả external service calls (qua Gateway).
     * Tự động thêm X-User-* headers từ RequestContext.
     */
    @Bean("gatewayWebClient")
    public WebClient gatewayWebClient(
            WebClient.Builder builder, 
            InternalServiceConfig internalServiceConfig) {
        return builder
            .baseUrl(gatewayBaseUrl)
            .filter((request, next) -> {
                // Thêm user context headers nếu có
                ClientRequest filtered = ClientRequest.from(request)
                    .headers(headers -> {
                        String userId = RequestContext.getUserId();
                        String userEmail = RequestContext.getUserEmail();
                        String userName = RequestContext.getUserName();
                        String userRoles = RequestContext.getUserRoles();
                        
                        if (userId != null && !userId.isEmpty()) {
                            headers.set("X-User-Id", userId);
                        }
                        if (userEmail != null && !userEmail.isEmpty()) {
                            headers.set("X-User-Email", userEmail);
                        }
                        if (userName != null && !userName.isEmpty()) {
                            headers.set("X-User-Name", userName);
                        }
                        if (userRoles != null && !userRoles.isEmpty()) {
                            headers.set("X-User-Roles", userRoles);
                        }
                        
                        // Đánh dấu đây là internal service call
                        headers.set("X-Internal-Call", "true");
                        
                        // Thêm Internal API Key cho scheduled tasks
                        // Nếu không có user context, đây có thể là scheduled task
                        if (userId == null || userId.isEmpty()) {
                            String apiKey = internalServiceConfig.getInternalApiKey();
                            headers.set(InternalServiceConfig.INTERNAL_API_KEY_HEADER, apiKey);
                            // Log để debug (chỉ log prefix để bảo mật)
                            String keyPrefix = apiKey != null && apiKey.length() > 10 
                                    ? apiKey.substring(0, 10) + "..." 
                                    : "null";
                            org.slf4j.LoggerFactory.getLogger(WebClientConfig.class)
                                    .debug("Adding Internal API Key for scheduled task: {}", keyPrefix);
                        }
                    })
                    .build();
                return next.exchange(filtered);
            })
            .build();
    }
}
