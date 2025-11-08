package server.apigateway.filter;

import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Value;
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
import server.apigateway.security.JwtUtils;

import java.util.Arrays;
import java.util.List;

@Component
public class AuthenticationFilter implements GlobalFilter, Ordered {

    private final JwtUtils jwtUtils;
    private final List<String> publicRoutes;

    public AuthenticationFilter(JwtUtils jwtUtils,
                                @Value("${app.security.public-routes}") String publicRoutesConfig) {
        this.jwtUtils = jwtUtils;
        this.publicRoutes = Arrays.asList(publicRoutesConfig.split(","));
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getURI().getPath();
        HttpHeaders headers = request.getHeaders();

        // 1. Bỏ qua nếu là đường dẫn công khai (public)
        if (isPublic(path)) {
            return chain.filter(exchange);
        }

        // 1.5. Cho phép internal service calls (đã có X-User-Id và X-Internal-Call headers)
        // Điều này cho phép OrderService -> Gateway -> TicketService
        if (headers.containsKey("X-User-Id") && headers.containsKey("X-Internal-Call")) {
            // Request này đã được authenticate trước đó từ service khác
            // Chỉ cần forward mà không cần validate lại JWT
            return chain.filter(exchange);
        }

        // 2. Lấy header Authorization
        if (!headers.containsKey(HttpHeaders.AUTHORIZATION)) {
            return onError(exchange, HttpStatus.UNAUTHORIZED, "Missing authorization header");
        }

        String authHeader = headers.getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return onError(exchange, HttpStatus.UNAUTHORIZED, "Invalid authorization header format");
        }

        // 3. Lấy token
        String token = authHeader.substring(7);

        // 4. Xác thực token
        if (!jwtUtils.validateToken(token)) {
            return onError(exchange, HttpStatus.UNAUTHORIZED, "Invalid JWT token");
        }

        // 5. Lấy claims và thêm header mới cho service con
        try {
            Claims claims = jwtUtils.extractAllClaims(token);
            String userId = claims.get("id", String.class);
            String userEmail = claims.getSubject();
            String userName = claims.get("name", String.class);
            String roles = claims.get("roles", String.class);

            // Thêm header vào request trước khi chuyển tiếp
            ServerHttpRequest modifiedRequest = request.mutate()
                    .header("X-User-Id", userId != null ? userId : "")
                    .header("X-User-Email", userEmail != null ? userEmail : "")
                    .header("X-User-Name", userName != null ? userName : "")
                    .header("X-User-Roles", roles != null ? roles : "")
                    .build();

            return chain.filter(exchange.mutate().request(modifiedRequest).build());
        } catch (Exception e) {
            return onError(exchange, HttpStatus.UNAUTHORIZED, "Error extracting user information from token");
        }
    }

    /**
     * Helper kiểm tra đường dẫn public
     */
    private boolean isPublic(String path) {
        return publicRoutes.stream().anyMatch(route -> path.startsWith(route.trim()));
    }

    /**
     * Helper trả về lỗi
     */
    private Mono<Void> onError(ServerWebExchange exchange, HttpStatus status, String message) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(status);
        // Có thể thêm body JSON nếu cần
        return response.setComplete();
    }

    @Override
    public int getOrder() {
        return -1; // Chạy bộ lọc này trước các bộ lọc khác
    }
}
