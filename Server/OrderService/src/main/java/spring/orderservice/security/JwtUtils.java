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

        // ⭐ SỬA Ở ĐÂY: Đọc tất cả các trường từ claims

        // 1. Đọc 'id' (Tên claim phải khớp với UserService)
        String userId = claims.get("id", String.class);

        // 2. Đọc 'email' (Thường là 'sub' - subject)
        String email = claims.getSubject();

        // 3. Đọc 'name' (Tên claim phải khớp với UserService)
        String name = claims.get("name", String.class);

        // 4. Đọc 'roles' (Bỏ comment nếu bạn cần check Role)
        /*
        List<String> roles = claims.get("roles", List.class);
        List<SimpleGrantedAuthority> authorities = (roles != null) ?
                roles.stream().map(SimpleGrantedAuthority::new).collect(Collectors.toList()) :
                List.of(); // Trả về danh sách rỗng nếu không có role
        */

        // 5. Build UserPrincipal với đầy đủ thông tin
        return UserPrincipal.builder()
                .id(userId)
                .email(email)
                .name(name)
                // .authorities(authorities)
                .build();
    }
}
