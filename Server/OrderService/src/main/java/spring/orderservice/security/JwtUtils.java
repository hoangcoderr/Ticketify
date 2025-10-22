package spring.orderservice.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtParser;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class JwtUtils {
    private final SecretKey secretKey;
    private final JwtParser jwtParser;

    public JwtUtils(@Value("${jwt.secret}") String secret) {
        // 1. Tạo khóa bí mật từ chuỗi trong application.yml
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes());

        // 2. Tạo trình phân tích (parser) có thể tái sử dụng
        this.jwtParser = Jwts.parser()
                .verifyWith(this.secretKey)
                .build();
    }

    /**
     * Xác thực token và trích xuất Claims (payload)
     */
    private Claims extractAllClaims(String token) {
        try {
            return jwtParser.parseSignedClaims(token).getPayload();
        } catch (Exception e) {
            return null;
        }
    }

    /**
     * Lấy UserPrincipal từ token
     */
    public UserPrincipal getPrincipalFromToken(String token) {
        Claims claims = extractAllClaims(token);
        if (claims == null) {
            return null;
        }

        // Đọc các trường tùy chỉnh (custom claims) bạn đã đặt
        String userId = claims.get("id", String.class);
        String email = claims.get("email", String.class);
        String name = claims.get("name", String.class);

        // Đọc 'roles' (giả sử là một List<String>)
        List<String> roles = claims.get("roles", List.class);
        List<SimpleGrantedAuthority> authorities = roles.stream()
                .map(role -> new SimpleGrantedAuthority("ROLE_" + role))
                .collect(Collectors.toList());

        return UserPrincipal.builder()
                .id(userId)
                .email(email)
                .name(name)
                .authorities(authorities)
                .build();
    }
}
