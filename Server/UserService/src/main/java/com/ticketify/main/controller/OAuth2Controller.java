package com.ticketify.main.controller;

import com.ticketify.main.dto.request.GoogleAuthRequest;
import com.ticketify.main.dto.request.GoogleTokenRequest;
import com.ticketify.main.dto.response.BaseResponse;
import com.ticketify.main.dto.response.GoogleUserInfo;
import com.ticketify.main.dto.response.OAuth2LoginResponse;
import com.ticketify.main.dto.response.ResponseFactory;
import com.ticketify.main.repository.UserRepository;
import com.ticketify.main.service.OAuth2Service;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users/auth/oauth2")
@RequiredArgsConstructor
@Slf4j
public class OAuth2Controller {
    private final OAuth2Service oauth2Service;

    @PostMapping("/google")
    public ResponseEntity<BaseResponse<OAuth2LoginResponse>> authenticateWithGoogle(
            @RequestBody GoogleTokenRequest request) {
        log.info("Received Google authentication request");
        OAuth2LoginResponse response = oauth2Service.authenticateWithGoogle(request.getAccessToken());
        log.info("Google authentication successful for user: {}", response.getEmail());
        return ResponseFactory.ok(response);
    }


    @PostMapping("/google/callback")
    public ResponseEntity<BaseResponse<OAuth2LoginResponse>> handleGoogleCallback(
            @RequestBody GoogleAuthRequest request) {

        log.info("Received Google authorization code");

        OAuth2LoginResponse response = oauth2Service.authenticateWithGoogleCode(request.getCode());

        log.info("Google authentication successful for user: {}", response.getEmail());

        return ResponseFactory.ok(response);
    }

}
