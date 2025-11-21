package spring.ticketservice.config;

import lombok.Getter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

/**
 * Cấu hình cho internal service authentication
 * Sử dụng API key để scheduled tasks có thể gọi các service khác
 */
@Configuration
@Getter
public class InternalServiceConfig {
    
    /**
     * Internal API key dùng cho scheduled tasks và service-to-service calls
     * Nên được set trong environment variables hoặc application.properties
     */
    @Value("${internal.api.key:INTERNAL_SERVICE_KEY_CHANGE_IN_PRODUCTION}")
    private String internalApiKey;
    
    /**
     * Header name cho internal API key
     */
    public static final String INTERNAL_API_KEY_HEADER = "X-Internal-API-Key";
}
