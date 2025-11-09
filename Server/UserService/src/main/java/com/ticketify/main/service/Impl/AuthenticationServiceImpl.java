package com.ticketify.main.service.Impl;

import com.ticketify.main.dto.request.UserLoginRequest;
import com.ticketify.main.dto.response.JwtDto;
import com.ticketify.main.exception.InvalidCredentialsException;
import com.ticketify.main.repository.UserRepository;
import com.ticketify.main.sercurity.CustomUserDetails;
import com.ticketify.main.sercurity.JwtTokenProvider;
import com.ticketify.main.service.AuthenticationService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;


import java.util.Date;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class AuthenticationServiceImpl implements AuthenticationService {
    UserRepository userRepository;
    PasswordEncoder passwordEncoder;
    AuthenticationManager authenticationManager;
    JwtTokenProvider jwtTokenProvider;
//    InvalidatedTokenRepository invalidatedTokenRepository;

//    @Override
//    public boolean authenticate(AuthenticationRequest authenticationRequest) {
//        return false;
//    }

    @Override
    public JwtDto login(UserLoginRequest authenticationRequest) {
        try{
            Authentication authentication = authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(authenticationRequest.getEmail(),authenticationRequest.getPassword()));

            CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

            String token = jwtTokenProvider.generateToken(userDetails);
            Date expiryDate = jwtTokenProvider.extractExpiration(token);
            return JwtDto.builder().token(token).expiredIn(expiryDate).build();
        }
        catch (AuthenticationException e){
            log.error("Authentication failed for email: {}", authenticationRequest.getEmail(), e);
            throw new InvalidCredentialsException("Invalid Username or Password");
        }
        catch (Exception e){
            log.error("Unexpected error during login for email: {}", authenticationRequest.getEmail(), e);
            throw new RuntimeException("Login failed. Please try again later.", e);
        }
    }

//    @Override
//    public void logout(TokenRequest tokenRequest) {
//        String token = tokenRequest.getToken();
//        if (token == null || token.trim().isEmpty()) {
//            log.warn("Logout failed: No token provided");
//            throw new InvalidCredentialsException("Invalid token");
//        }
//        if (jwtTokenProvider.isTokenExpired(token)) {
//            log.warn("Logout failed: Token is expired");
//            throw new InvalidCredentialsException("Token is expired");
//        }
//        String tokenId = jwtTokenProvider.extractId(token);
//        if (tokenId == null) {
//            log.warn("Logout failed: Invalid token structure");
//            throw new InvalidCredentialsException("Invalid token");
//        }
//        if (invalidatedTokenRepository.existsById(tokenId)) {
//            log.info("Token {} has already been invalidated", tokenId);
//            return;
//        }
//        Date expiryDate = jwtTokenProvider.extractExpiration(token);
//        InvalidatedToken invalidatedToken = new InvalidatedToken(tokenId, expiryDate);
//        invalidatedTokenRepository.save(invalidatedToken);
//
//        log.info("Logout successful: Token {} has been invalidated", tokenId);
//    }


}
