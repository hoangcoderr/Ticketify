package com.ticketify.main.service;

import com.ticketify.main.dto.response.GoogleUserInfo;
import com.ticketify.main.dto.response.OAuth2LoginResponse;

public interface OAuth2Service {
    GoogleUserInfo verifyGoogleToken(String accessToken);
    OAuth2LoginResponse authenticateWithGoogle(String accessToken);
    OAuth2LoginResponse authenticateWithGoogleCode(String code);

}
