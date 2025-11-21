 package server.paymentservice.config;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.http.codec.json.Jackson2JsonDecoder;
import org.springframework.http.codec.json.Jackson2JsonEncoder;
import org.springframework.web.reactive.function.client.ExchangeStrategies;
import org.springframework.web.reactive.function.client.WebClient;

import com.fasterxml.jackson.databind.ObjectMapper;

import reactor.netty.http.client.HttpClient;
import reactor.netty.resources.ConnectionProvider;

import java.time.Duration;

/**
 * WebClient configuration cho PaymentService
 * Cung cấp WebClient để gọi các services khác qua API Gateway
 */
@Configuration
public class WebClientConfig {

    @Value("${app.gateway.base-url:http://api-gateway}")
    private String gatewayBaseUrl;

    /**
     * WebClient.Builder với Load Balancer (cho internal service calls)
     */
    @Bean
    @LoadBalanced
    public WebClient.Builder loadBalancedWebClientBuilder(ObjectMapper objectMapper) {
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
     * WebClient.Builder không có Load Balancer (cho external API calls như SePay)
     * Có cấu hình DNS resolver và connection pool để xử lý kết nối external APIs
     */
    @Bean
    public WebClient.Builder plainWebClientBuilder(ObjectMapper objectMapper) {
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

        // Cấu hình Connection Provider với pool để tái sử dụng kết nối
        ConnectionProvider provider = ConnectionProvider.builder("custom")
                .maxConnections(100)
                .maxIdleTime(Duration.ofSeconds(30))
                .maxLifeTime(Duration.ofSeconds(60))
                .pendingAcquireTimeout(Duration.ofSeconds(60))
                .evictInBackground(Duration.ofSeconds(120))
                .build();

        // Cấu hình HttpClient với DNS resolver để xử lý DNS resolution trong container
             HttpClient httpClient = HttpClient.create(provider)
                .resolver(spec -> spec.queryTimeout(Duration.ofSeconds(5))) // Timeout cho DNS query
                .responseTimeout(Duration.ofSeconds(30));      // Timeout cho HTTP response

        return WebClient.builder()
                .exchangeStrategies(strategies)
                .clientConnector(new ReactorClientHttpConnector(httpClient));
    }

    /**
     * WebClient để gọi các services khác qua API Gateway
     * Sử dụng @Qualifier("gatewayWebClient") khi inject
     * 
     * Sử dụng plainWebClientBuilder (không có LoadBalancer) vì gatewayBaseUrl là full URL
     * (http://localhost:8000 hoặc http://api-gateway:8000), không phải service name
     */
    @Bean("gatewayWebClient")
    public WebClient gatewayWebClient(@Qualifier("plainWebClientBuilder") WebClient.Builder plainWebClientBuilder) {
        return plainWebClientBuilder
                .baseUrl(gatewayBaseUrl)
                .filter((request, next) -> {
                    // Đánh dấu đây là internal service call
                    // API Gateway yêu cầu cả X-User-Id và X-Internal-Call để bypass authentication
                    var filtered = org.springframework.web.reactive.function.client.ClientRequest.from(request)
                            .header("X-Internal-Call", "true")
                            .header("X-User-Id", "SYSTEM") // Giá trị đặc biệt cho internal service calls
                            .build();
                    return next.exchange(filtered);
                })
                .build();
    }
}
