package com.ticketify.main.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OAuth2LoginResponse {
    private String token;
    private Date expiredIn;
    private String userId;
    private String email;
    private String fullName;
    private String role;
    private String profilePicture;
    private boolean isNewUser; // true nếu user mới được tạo
}