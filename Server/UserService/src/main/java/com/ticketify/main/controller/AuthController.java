package com.ticketify.main.controller;

import com.ticketify.main.dto.request.UserLoginRequest;
import com.ticketify.main.dto.response.BaseResponse;
import com.ticketify.main.dto.response.JwtDto;
import com.ticketify.main.dto.response.ResponseFactory;
import com.ticketify.main.service.AuthenticationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("api/v1/users/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthenticationService authenticationService;

    @PostMapping("/login")
    public ResponseEntity<BaseResponse<JwtDto>> login(@Valid @RequestBody UserLoginRequest userLoginRequest) {
        return ResponseFactory.ok(authenticationService.login(userLoginRequest));
    }
}
