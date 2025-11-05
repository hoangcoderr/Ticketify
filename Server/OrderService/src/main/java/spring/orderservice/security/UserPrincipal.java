package spring.orderservice.security;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

@Data@Builder@NoArgsConstructor@AllArgsConstructor
public class UserPrincipal implements UserDetails {
    private String id;
    private String email;
    private String name;
    private Collection<? extends GrantedAuthority> authorities;


    @Override
    public String getPassword() {
        return "";
    }

    @Override
    public String getUsername() { return this.email; }

    @Override
    public boolean isAccountNonExpired() {
        return true; // luôn hợp lệ
    }

    @Override
    public boolean isAccountNonLocked() {
        return true; // không bị khóa
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true; // thông tin đăng nhập vẫn hợp lệ
    }

    @Override
    public boolean isEnabled() {
        return true; // tài khoản đang kích hoạt
    }
}
