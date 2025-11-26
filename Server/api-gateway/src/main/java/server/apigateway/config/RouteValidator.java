package server.apigateway.config;

import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.util.AntPathMatcher;
import org.springframework.web.server.ServerWebExchange;

import java.util.List;

@Component
public class RouteValidator {

    // Sử dụng AntPathMatcher để so khớp URL (ví dụ: /api/events/**)
    private final AntPathMatcher pathMatcher = new AntPathMatcher();

    // --- ĐỊNH NGHĨA QUY TẮC BẢO MẬT TẠI ĐÂY ---

    // (1) Danh sách các API công khai, không cần token
    public static final List<String> publicApiEndpoints = List.of(
            "/api/users/auth/login",
            "/api/users/auth/signup",
            "/api/users/auth/oauth2/**",
            "/api/events",
            "/api/events/search",
            "/api/events/featured", // API "Sự kiện Đặc biệt"
            "/api/events/trending", // API "Top Trending"
            "/api/events/locations/**", // Lấy tỉnh/thành
            "/api/events/categories", // Lấy danh mục
            "/api/events/*", // Cho phép xem chi tiết sự kiện (1 segment sau /events)
            "/api/ticket-types/session/**", // Lấy ticket types theo session
            "/api/ticket-types/event/**", // Lấy ticket types theo event (public để xem giá vé)
            "/api/payments/sepay/webhook", // Webhook của SePay
            "/uploads/**" // Static files (images, etc.)
    );

    // (2) Danh sách các API yêu cầu ADMIN (Regex/Ant Pattern)
    // Áp dụng cho bất kỳ phương thức nào (POST, PUT, DELETE)
    public static final List<String> adminApiEndpoints = List.of(
            "/api/events/admin/**", // Mọi API bắt đầu bằng /admin/
            "/api/events/categories/**", // Quản lý Category
            "/api/events/venues/**", // Quản lý Venue
            "/api/events/organizers/**", // Quản lý Organizer
            "/api/events/**/feature", // API "Sự kiện Đặc biệt"
            "/api/events/**/publish", // API publish, cancel...
            "/api/events/**/cancel",
            "/api/events/**/postpone",
            "/api/events/**/complete",
            "/api/payments/payouts/**/status" // Cập nhật trạng thái payout
    );

    // Các API luôn yêu cầu ADMIN kể cả GET
    public static final List<String> adminAlwaysApiEndpoints = List.of(
            "/api/payments/payouts" // Danh sách payout
    );

    // (3) API yêu cầu xác thực (ví dụ: ROLE_USER)
    // (Bất kỳ API nào không public và không phải admin)
    public static final List<String> userApiEndpoints = List.of(
            "/api/orders/**", // Đặt hàng, xem lịch sử đơn hàng
            "/api/users/updateUser/**", // Cập nhật profile
            "/api/tickets/users/**", // Xem vé của tôi
            "/api/payments/payouts/request",
            "/api/payments/payouts/organizers/**",
            "/api/ticket-types/**" // Quản lý ticket types
    );

    // --- KẾT THÚC ĐỊNH NGHĨA ---


    // Hàm kiểm tra xem có phải API public không
    public boolean isPublic(ServerWebExchange exchange) {
        String path = exchange.getRequest().getURI().getPath();
        return publicApiEndpoints.stream()
                .anyMatch(p -> pathMatcher.match(p, path));
    }

    // Hàm kiểm tra xem có phải API admin không
    public boolean isAdminRoute(ServerWebExchange exchange) {
        String path = exchange.getRequest().getURI().getPath();
        if (adminAlwaysApiEndpoints.stream().anyMatch(p -> pathMatcher.match(p, path))) {
            return true;
        }
        // Chỉ kiểm tra các phương thức nguy hiểm
        HttpMethod method = exchange.getRequest().getMethod();
        if (method == HttpMethod.POST || method == HttpMethod.PUT || method == HttpMethod.DELETE || method == HttpMethod.PATCH) {
            return adminApiEndpoints.stream()
                    .anyMatch(p -> pathMatcher.match(p, path));
        }
        return false;
    }

    // Hàm kiểm tra xem có phải API user (đã login) không
    public boolean isUserRoute(ServerWebExchange exchange) {
        String path = exchange.getRequest().getURI().getPath();
        return userApiEndpoints.stream()
                .anyMatch(p -> pathMatcher.match(p, path));
    }
}