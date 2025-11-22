package server.apigateway.filter;

import io.jsonwebtoken.Claims;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;
import server.apigateway.config.RouteValidator;
import server.apigateway.security.JwtUtils;

@Component
@Slf4j
public class AuthenticationFilter implements GlobalFilter, Ordered {

    private final JwtUtils jwtUtils;
    private final RouteValidator routeValidator;

    public AuthenticationFilter(JwtUtils jwtUtils, RouteValidator routeValidator) {
        this.jwtUtils = jwtUtils;
        this.routeValidator = routeValidator;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getURI().getPath();
        HttpHeaders headers = request.getHeaders();

        log.debug("Processing request: {} {}", request.getMethod(), path);

        // 1. Bỏ qua nếu là đường dẫn công khai (public)
        if (routeValidator.isPublic(exchange)) {
            log.debug("Public route detected, allowing access: {}", path);
            return chain.filter(exchange);
        }

        // 1.5. Cho phép internal service calls với Internal API Key
        String internalApiKey = headers.getFirst("X-Internal-API-Key");
        if (internalApiKey != null && !internalApiKey.isEmpty()) {
            // Validate internal API key (nên match với config)
            String expectedKey = System.getenv("INTERNAL_API_KEY");
            if (expectedKey == null || expectedKey.isEmpty()) {
                expectedKey = "INTERNAL_SERVICE_KEY_CHANGE_IN_PRODUCTION";
            }
            
            log.debug("Checking internal API key for path: {}", path);
            log.debug("Received key prefix: {}", internalApiKey.length() > 10 ? internalApiKey.substring(0, 10) + "..." : internalApiKey);
            log.debug("Expected key prefix: {}", expectedKey.length() > 10 ? expectedKey.substring(0, 10) + "..." : expectedKey);
            
            if (internalApiKey.equals(expectedKey)) {
                log.info("Internal API key validated, allowing access for scheduled task to: {}", path);
                return chain.filter(exchange);
            } else {
                log.warn("Invalid internal API key provided for path: {}", path);
            }
        }
        
        // 1.6. Cho phép internal service calls (đã có X-User-Id và X-Internal-Call headers)
        if (headers.containsKey("X-User-Id") && headers.containsKey("X-Internal-Call")) {
            log.debug("Internal service call detected, allowing access");
            return chain.filter(exchange);
        }

        // 2. Lấy header Authorization
        if (!headers.containsKey(HttpHeaders.AUTHORIZATION)) {
            log.warn("Missing authorization header for path: {}", path);
            return onError(exchange, HttpStatus.UNAUTHORIZED, "Missing authorization header");
        }

        String authHeader = headers.getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            log.warn("Invalid authorization header format for path: {}", path);
            return onError(exchange, HttpStatus.UNAUTHORIZED, "Invalid authorization header format");
        }

        // 3. Lấy token
        String token = authHeader.substring(7);

        // 4. Xác thực token
        if (!jwtUtils.validateToken(token)) {
            log.warn("Invalid JWT token for path: {}", path);
            return onError(exchange, HttpStatus.UNAUTHORIZED, "Invalid JWT token");
        }

        // 5. Lấy claims và kiểm tra phân quyền
        try {
            Claims claims = jwtUtils.extractAllClaims(token);
            String userId = claims.get("id", String.class);
            String userEmail = claims.getSubject();
            String userName = claims.get("name", String.class);
            String role = claims.get("role", String.class); // Đọc "role" (singular)

            log.debug("User {} with role {} accessing {}", userId, role, path);

            // 6. Kiểm tra phân quyền Admin
            if (routeValidator.isAdminRoute(exchange)) {
                if (role == null || !role.equals("ROLE_ADMIN")) {
                    log.warn("User {} attempted to access admin route {} without proper role", userId, path);
                    return onError(exchange, HttpStatus.FORBIDDEN, "Access denied. Admin role required.");
                }
                log.debug("Admin authorization successful for user {}", userId);
            }

            // 7. Kiểm tra phân quyền User (đã login)
            if (routeValidator.isUserRoute(exchange)) {
                if (role == null || (!role.equals("ROLE_USER") && !role.equals("ROLE_ADMIN"))) {
                    log.warn("User {} attempted to access user route {} without proper authentication", userId, path);
                    return onError(exchange, HttpStatus.FORBIDDEN, "Access denied. User authentication required.");
                }
                log.debug("User authorization successful for user {}", userId);
            }

            // 8. Thêm header vào request trước khi chuyển tiếp
            ServerHttpRequest modifiedRequest = request.mutate()
                    .header("X-User-Id", userId != null ? userId : "")
                    .header("X-User-Email", userEmail != null ? userEmail : "")
                    .header("X-User-Name", userName != null ? userName : "")
                    .header("X-User-Role", role != null ? role : "")
                    .build();

            return chain.filter(exchange.mutate().request(modifiedRequest).build());
        } catch (Exception e) {
            log.error("Error extracting user information from token for path {}: {}", path, e.getMessage());
            return onError(exchange, HttpStatus.UNAUTHORIZED, "Error extracting user information from token");
        }
    }

    /**
     * Helper trả về lỗi
     */
    private Mono<Void> onError(ServerWebExchange exchange, HttpStatus status, String message) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(status);
        response.getHeaders().add("Content-Type", "application/json");
        // Có thể thêm body JSON nếu cần
        log.warn("Request rejected: {}", message);
        return response.setComplete();
    }

    @Override
    public int getOrder() {
        return -1; // Chạy bộ lọc này trước các bộ lọc khác
    }
}
