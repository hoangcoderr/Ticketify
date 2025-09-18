package com.ticketify.main.service;

import com.ticketify.main.dto.request.TokenRequest;
import com.ticketify.main.dto.request.UserLoginRequest;
import com.ticketify.main.dto.response.JwtDto;
import org.springframework.stereotype.Service;


@Service
public interface AuthenticationService {
//    boolean authenticate(UserLoginRequest authenticationRequest);
    JwtDto login(UserLoginRequest authenticationRequest);
//    void logout(TokenRequest tokenRequest);
}
