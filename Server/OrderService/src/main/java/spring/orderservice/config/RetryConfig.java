package spring.orderservice.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.retry.annotation.EnableRetry;
import org.springframework.retry.backoff.FixedBackOffPolicy;
import org.springframework.retry.policy.SimpleRetryPolicy;
import org.springframework.retry.support.RetryTemplate;

/**
 * Cấu hình retry cho các operation quan trọng
 * Đặc biệt là khi hủy Reservation để đảm bảo vé được trả lại
 */
@Configuration
@EnableRetry
@Slf4j
public class RetryConfig {

    /**
     * RetryTemplate cho việc hủy Reservation
     * - Retry tối đa 3 lần
     * - Delay 2 giây giữa các lần retry
     */
    @Bean
    public RetryTemplate reservationCancelRetryTemplate() {
        RetryTemplate retryTemplate = new RetryTemplate();
        
        // Retry policy: tối đa 3 lần
        SimpleRetryPolicy retryPolicy = new SimpleRetryPolicy();
        retryPolicy.setMaxAttempts(3);
        retryTemplate.setRetryPolicy(retryPolicy);
        
        // Backoff policy: delay 2 giây giữa các lần retry
        FixedBackOffPolicy backOffPolicy = new FixedBackOffPolicy();
        backOffPolicy.setBackOffPeriod(2000L); // 2 seconds
        retryTemplate.setBackOffPolicy(backOffPolicy);
        
        // Logging
        retryTemplate.registerListener(new org.springframework.retry.RetryListener() {
            @Override
            public <T, E extends Throwable> void onError(
                    org.springframework.retry.RetryContext context,
                    org.springframework.retry.RetryCallback<T, E> callback,
                    Throwable throwable) {
                log.warn("Retry attempt {} failed: {}", 
                        context.getRetryCount(), throwable.getMessage());
            }
        });
        
        return retryTemplate;
    }
}
