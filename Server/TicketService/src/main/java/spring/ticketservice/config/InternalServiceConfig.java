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

    @Value("${internal.api.key:INTERNAL_SERVICE_KEY_CHANGE_IN_PRODUCTION}")
    private String internalApiKey;
    public static final String INTERNAL_API_KEY_HEADER = "X-Internal-API-Key";
}
