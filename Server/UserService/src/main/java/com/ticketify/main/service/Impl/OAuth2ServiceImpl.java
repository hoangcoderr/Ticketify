package com.ticketify.main.service.Impl;

import com.ticketify.main.config.RabbitMQConfig;
import com.ticketify.main.constant.Role;
import com.ticketify.main.dto.response.GoogleTokenResponse;
import com.ticketify.main.dto.response.GoogleUserInfo;
import com.ticketify.main.dto.response.OAuth2LoginResponse;
import com.ticketify.main.entity.UserEntity;
import com.ticketify.main.exception.InvalidCredentialsException;
import com.ticketify.main.repository.UserRepository;
import com.ticketify.main.security.CustomUserDetails;
import com.ticketify.main.security.JwtTokenProvider;
import com.ticketify.main.service.OAuth2Service;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import server.commonevents.events.evencommon.UserRegisteredEvent;

import java.util.Date;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class OAuth2ServiceImpl implements OAuth2Service {
    private final UserRepository userRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final WebClient.Builder webClientBuilder;
    private final RabbitTemplate rabbitTemplate;

    @Value("${spring.security.oauth2.client.registration.google.client-id}")
    private String googleClientId;

    @Value("${spring.security.oauth2.client.registration.google.client-secret}")
    private String googleClientSecret;

    @Value("${spring.security.oauth2.client.registration.google.redirect-uri}")
    private String redirectUri;

    @Override
    public GoogleUserInfo verifyGoogleToken(String accessToken) {
        try {
            log.info("Verifying Google access token");
            WebClient webClient = webClientBuilder.build();
            GoogleUserInfo userInfo = webClient.get()
                    .uri("https://www.googleapis.com/oauth2/v3/userinfo")
                    .header("Authorization", "Bearer " + accessToken)
                    .retrieve()
                    .bodyToMono(GoogleUserInfo.class)
                    .block();

            if (userInfo == null || userInfo.getEmail() == null) {
                log.error("Failed to retrieve user info from Google");
                throw new InvalidCredentialsException("Invalid Google token");
            }

            if (Boolean.FALSE.equals(userInfo.getEmailVerified())) {
                log.error("Email not verified: {}", userInfo.getEmail());
                throw new InvalidCredentialsException("Email not verified with Google");
            }

            log.info("Google token verified successfully for email: {}", userInfo.getEmail());
            return userInfo;

        } catch (WebClientResponseException e) {
            log.error("Google API error: Status={}, Body={}", e.getStatusCode(), e.getResponseBodyAsString());
            throw new InvalidCredentialsException("Invalid Google token");
        } catch (Exception e) {
            log.error("Error verifying Google token: {}", e.getMessage(), e);
            throw new InvalidCredentialsException("Failed to verify Google token");
        }
    }

    @Override
    @Transactional
    public OAuth2LoginResponse authenticateWithGoogle(String accessToken) {
        try {
            // 1. Verify token and get user info from Google
            GoogleUserInfo googleUser = verifyGoogleToken(accessToken);
            // 2. Find or create user
            UserEntity user;
            boolean isNewUser = false;
            // Try to find by Google ID first
            Optional<UserEntity> existingUser = userRepository.findByGoogleId(googleUser.getSub());

            if (existingUser.isPresent()) {
                // Case 1: found by Google ID
                user = existingUser.get();
                updateUserProfile(user, googleUser);
            } else {
                // Case 2: found by email
                existingUser = userRepository.findByEmail(googleUser.getEmail());
                if (existingUser.isPresent()) {
                    user = existingUser.get();
                    boolean updated = false;

                    if (user.getGoogleId() == null) {
                        user.setGoogleId(googleUser.getSub());
                        user.setOauthProvider("GOOGLE");
                        updated = true;
                    }

                    if (updateUserProfile(user, googleUser)) { // đổi trả về boolean
                        updated = true;
                    }

                    if (updated) {
                        userRepository.save(user);
                    }

                    log.info("Linked Google account to existing user: {}", user.getEmail());
                } else {
                    // Case 3: create new user
                    user = createGoogleUser(googleUser);
                    isNewUser = true;
                    userRepository.save(user);

                    UserRegisteredEvent event = UserRegisteredEvent.builder()
                            .userId(user.getUserId())
                            .email(user.getEmail())
                            .name(user.getFullName())
                            .build();
                    publishEventAfterCommit("user.registered", event);

                    log.info("Created new user from Google: {}", user.getEmail());
                }
            }


            // 3. Generate JWT token
            CustomUserDetails userDetails = new CustomUserDetails(user);
            String jwtToken = jwtTokenProvider.generateToken(userDetails);
            Date expiryDate = jwtTokenProvider.extractExpiration(jwtToken);

            log.info("JWT token generated for user: {}", user.getEmail());

            // 4. Build response
            return OAuth2LoginResponse.builder()
                    .token(jwtToken)
                    .expiredIn(expiryDate)
                    .userId(user.getUserId())
                    .email(user.getEmail())
                    .fullName(user.getFullName())
                    .role(user.getRole().name())
                    .profilePicture(user.getProfilePicture())
                    .isNewUser(isNewUser)
                    .build();

        } catch (InvalidCredentialsException e) {
            log.error("Authentication failed: {}", e.getMessage());
            throw e;
        } catch (Exception e) {
            log.error("Unexpected error during Google authentication: {}", e.getMessage(), e);
            throw new RuntimeException("Google authentication failed. Please try again later.", e);
        }
    }
    @Override
    @Transactional
    public OAuth2LoginResponse authenticateWithGoogleCode(String code) {
        try {
            log.info("Exchanging authorization code for access token");

            // 1. Exchange code for access token
            GoogleTokenResponse tokenResponse = exchangeCodeForToken(code);

            if (tokenResponse == null || tokenResponse.getAccessToken() == null) {
                throw new InvalidCredentialsException("Failed to get access token from Google");
            }

            log.info("Access token obtained successfully");

            // 2. Use access token to authenticate
            return authenticateWithGoogle(tokenResponse.getAccessToken());

        } catch (InvalidCredentialsException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error during Google code exchange: {}", e.getMessage(), e);
            throw new RuntimeException("Google authentication failed. Please try again.", e);
        }
    }

    private GoogleTokenResponse exchangeCodeForToken(String code) {
        try {
            WebClient webClient = webClientBuilder.build();
            // Prepare form data
            MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
            formData.add("code", code);
            formData.add("client_id", googleClientId);
            formData.add("client_secret", googleClientSecret);
            formData.add("redirect_uri", redirectUri);
            formData.add("grant_type", "authorization_code");

            // Exchange code for token
            GoogleTokenResponse response = webClient.post()
                    .uri("https://oauth2.googleapis.com/token")
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromFormData(formData))
                    .retrieve()
                    .bodyToMono(GoogleTokenResponse.class)
                    .block();

            return response;
        } catch (Exception e) {
            log.error("Error exchanging code for token: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to exchange authorization code", e);
        }
    }

    private UserEntity createGoogleUser(GoogleUserInfo googleUser) {
        UserEntity newUser = new UserEntity();
        newUser.setEmail(googleUser.getEmail());
        newUser.setFullName(googleUser.getName() != null ? googleUser.getName() : googleUser.getEmail());
        newUser.setPassword(""); // No password for OAuth users
        newUser.setRole(Role.USER);
        newUser.setGoogleId(googleUser.getSub());
        newUser.setProfilePicture(googleUser.getPicture());
        newUser.setOauthProvider("GOOGLE");

        return newUser;
    }
    private void publishEventAfterCommit(String routingKey, Object event) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                try {
                    String exchange = RabbitMQConfig.USER_EXCHANGE_NAME;

                    rabbitTemplate.convertAndSend(exchange, routingKey, event);
                } catch (Exception e) {
                    throw new RuntimeException("Failed to publish event: " + e.getMessage());
                }
            }
        });
    }

    private boolean updateUserProfile(UserEntity user, GoogleUserInfo googleUser) {
        boolean updated = false;
        if (googleUser.getName() != null && !googleUser.getName().equals(user.getFullName())) {
            user.setFullName(googleUser.getName());
            updated = true;
        }
        if (googleUser.getPicture() != null && !googleUser.getPicture().equals(user.getProfilePicture())) {
            user.setProfilePicture(googleUser.getPicture());
            updated = true;
        }
        return updated;
    }
}
