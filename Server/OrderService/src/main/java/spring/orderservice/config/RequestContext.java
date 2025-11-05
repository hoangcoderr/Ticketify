package spring.orderservice.config;

/**
 * ThreadLocal storage cho user context từ Gateway headers.
 * Được sử dụng để truyền user information xuống các WebClient calls.
 */
public class RequestContext {
    private static final ThreadLocal<String> userId = new ThreadLocal<>();
    private static final ThreadLocal<String> userEmail = new ThreadLocal<>();
    private static final ThreadLocal<String> userName = new ThreadLocal<>();
    private static final ThreadLocal<String> userRoles = new ThreadLocal<>();

    public static void setUserId(String id) {
        userId.set(id);
    }

    public static String getUserId() {
        return userId.get();
    }

    public static void setUserEmail(String email) {
        userEmail.set(email);
    }

    public static String getUserEmail() {
        return userEmail.get();
    }

    public static void setUserName(String name) {
        userName.set(name);
    }

    public static String getUserName() {
        return userName.get();
    }

    public static void setUserRoles(String roles) {
        userRoles.set(roles);
    }

    public static String getUserRoles() {
        return userRoles.get();
    }

    /**
     * Clear all context. PHẢI gọi trong finally block.
     */
    public static void clear() {
        userId.remove();
        userEmail.remove();
        userName.remove();
        userRoles.remove();
    }
}
