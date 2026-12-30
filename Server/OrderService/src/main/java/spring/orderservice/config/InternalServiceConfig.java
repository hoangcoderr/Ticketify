package spring.orderservice.config;

import lombok.Getter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.Assert;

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
    private final String internalApiKey;

    public InternalServiceConfig(@Value("${internal.api.key}") String internalApiKey) {
        Assert.hasText(internalApiKey, "INTERNAL_API_KEY must be set");
        this.internalApiKey = internalApiKey;
    }

    /**
     * Header name cho internal API key
     */
    public static final String INTERNAL_API_KEY_HEADER = "X-Internal-API-Key";
}
