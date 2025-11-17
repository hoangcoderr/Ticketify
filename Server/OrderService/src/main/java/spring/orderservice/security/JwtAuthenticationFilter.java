package spring.orderservice.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final JwtUtils jwtUtils;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        // 1. Lấy header 'Authorization'
        final String authHeader = request.getHeader("Authorization");
        // 2. Nếu không có header hoặc không phải 'Bearer' -> Bỏ qua
        // Request sẽ đi tiếp mà không được xác thực
        // (Đây là trường hợp của Guest - Khách vãng lai)
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }
        // 3. Lấy chuỗi JWT
        final String jwt = authHeader.substring(7);
        // 4. Giải mã token
        UserPrincipal userPrincipal = jwtUtils.getPrincipalFromToken(jwt);
        // 5. Nếu token hợp lệ -> Đặt vào SecurityContext
        if (userPrincipal != null) {
            // Tạo đối tượng Authentication
            UsernamePasswordAuthenticationToken authToken =
                    new UsernamePasswordAuthenticationToken(
                            userPrincipal, // Đây là @AuthenticationPrincipal
                            null, // Không dùng password
                            userPrincipal.getAuthorities()
                    );

            authToken.setDetails(
                    new WebAuthenticationDetailsSource().buildDetails(request)
            );
            // Đặt vào SecurityContext
            SecurityContextHolder.getContext().setAuthentication(authToken);
        }

        // 6. Cho request đi tiếp
        filterChain.doFilter(request, response);
    }
}
