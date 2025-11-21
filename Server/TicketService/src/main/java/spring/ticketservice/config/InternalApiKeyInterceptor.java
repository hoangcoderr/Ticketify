package spring.ticketservice.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * Interceptor để xác thực Internal API Key
 * Cho phép scheduled tasks và internal services gọi API mà không cần user authentication
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class InternalApiKeyInterceptor implements HandlerInterceptor {
    
    private final InternalServiceConfig internalServiceConfig;
    
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        String apiKey = request.getHeader(InternalServiceConfig.INTERNAL_API_KEY_HEADER);
        
        // Nếu có internal API key hợp lệ, cho phép request đi qua
        if (apiKey != null && apiKey.equals(internalServiceConfig.getInternalApiKey())) {
            log.debug("Internal API key validated for request: {} {}", 
                    request.getMethod(), request.getRequestURI());
            
            // Set attribute để các controller biết đây là internal request
            request.setAttribute("isInternalRequest", true);
            return true;
        }
        
        // Nếu không có internal API key, tiếp tục với authentication bình thường
        return true;
    }
}
