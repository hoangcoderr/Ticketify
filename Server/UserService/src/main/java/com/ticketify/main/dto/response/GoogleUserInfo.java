package com.ticketify.main.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GoogleUserInfo {
    private String sub; // Google User ID
    private String email;
    private String name;
    private String givenName;
    private String familyName;
    private String picture;
    private Boolean emailVerified;
}