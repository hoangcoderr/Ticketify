package spring.ticketservice.config;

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

    private final String internalApiKey;

    public InternalServiceConfig(@Value("${internal.api.key}") String internalApiKey) {
        Assert.hasText(internalApiKey, "INTERNAL_API_KEY must be set");
        this.internalApiKey = internalApiKey;
    }

    public static final String INTERNAL_API_KEY_HEADER = "X-Internal-API-Key";
}
