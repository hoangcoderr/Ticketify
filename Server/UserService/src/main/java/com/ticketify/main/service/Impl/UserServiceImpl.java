package com.ticketify.main.service.Impl;

import com.ticketify.main.config.RabbitMQConfig;
import com.ticketify.main.dto.request.UserCreationRequest;
import com.ticketify.main.dto.request.UserUpdateRequest;
import com.ticketify.main.dto.response.UserResponse;
import com.ticketify.main.entity.UserEntity;
import com.ticketify.main.exception.EmailAlreadyExistsException;
import com.ticketify.main.exception.PhoneAlreadyExistsException;
import com.ticketify.main.exception.UserNotFoundException;
import com.ticketify.main.mapper.UserMapper;
import com.ticketify.main.repository.UserRepository;
import com.ticketify.main.service.UserService;
import jakarta.transaction.Transactional;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import server.commonevents.events.evencommon.UserRegisteredEvent;
//import server.commonevents.events.evencommon.UserRegisteredEvent;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserServiceImpl implements UserService {
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final RabbitTemplate rabbitTemplate;

    @Autowired
    public UserServiceImpl(UserRepository userRepository, UserMapper userMapper, PasswordEncoder passwordEncoder, RabbitTemplate rabbitTemplate) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
        this.rabbitTemplate = rabbitTemplate;
    }

    @Override
    @Transactional
    public UserResponse createUser(UserCreationRequest userCreationRequest) {
        if (userRepository.existsByEmail(userCreationRequest.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        if (userCreationRequest.getEmail() == null || userCreationRequest.getEmail().isEmpty()) {
            throw new IllegalArgumentException("Please provide a valid email");
        }
        // bắt thêm cái valid email
        UserEntity userEntity = userMapper.convertToUserEntity(userCreationRequest);
        userEntity.setPassword(passwordEncoder.encode(userCreationRequest.getPassword()));
        userEntity.setFullName(userCreationRequest.getEmail());
        UserEntity savedUser = userRepository.save(userEntity);
        UserRegisteredEvent event = UserRegisteredEvent.builder()
                .userId(savedUser.getUserId())
                .email(savedUser.getEmail())
                .name(savedUser.getFullName())
                .build();
        publishEventAfterCommit("user.registered", event);
        return userMapper.convertToUserResponse(userRepository.save(userEntity));
    }

    private void publishEventAfterCommit(String routingKey, Object event) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                try {
                    String exchange = RabbitMQConfig.USER_EXCHANGE_NAME;

                    rabbitTemplate.convertAndSend(exchange, routingKey, event);
                } catch (Exception e) {
                    // (Trong production, cần cơ chế retry/outbox pattern)
                }
            }
        });
    }

    @Override
    public UserResponse getUserById(String userId) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found with ID: " + userId));

        return userMapper.convertToUserResponse(user);
    }

    @Override
    public UserResponse getUserByEmail(String email) {
        UserEntity user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found with email: " + email));
        return userMapper.convertToUserResponse(user);
    }

    @Override
    public UserResponse getUserByPhone(String phone) {
        UserEntity user = userRepository.findByPhone(phone)
                .orElseThrow(() -> new UserNotFoundException("User not found with phone: " + phone));

        return userMapper.convertToUserResponse(user);
    }

    @Override
    public List<UserResponse> getAllUsers() {
        List<UserEntity> users = userRepository.findAll();
        return users.stream()
                .map(userMapper::convertToUserResponse)
                .collect(Collectors.toList());
    }

    @Override
    public Page<UserResponse> getAllUsers(Pageable pageable) {
        Page<UserEntity> users = userRepository.findAll(pageable);
        return users.map(userMapper::convertToUserResponse);
    }

    @Override
    public Page<UserResponse> searchUsers(String searchTerm, Pageable pageable) {
        Page<UserEntity> users = userRepository.searchUsers(searchTerm, pageable);
        return users.map(userMapper::convertToUserResponse);
    }

    @Override
    public UserResponse updateUser(String userId, UserUpdateRequest userUpdateRequest) {
        UserEntity existingUser = userRepository.findById(userId)
                .orElseThrow(() -> {
                    return new UserNotFoundException("User not found with ID: " + userId);
                });

        if (userUpdateRequest.getPhone() != null &&
                !userUpdateRequest.getPhone().equals(existingUser.getPhone()) &&
                userRepository.existsByPhone(userUpdateRequest.getPhone())) {
            throw new PhoneAlreadyExistsException("Phone already exists: " + userUpdateRequest.getPhone());
        }

        if (userUpdateRequest.getEmail() != null &&
                !userUpdateRequest.getEmail().equals(existingUser.getEmail()) &&
                userRepository.existsByEmail(userUpdateRequest.getEmail())) {
            throw new EmailAlreadyExistsException("Email already exists: " + userUpdateRequest.getEmail());
        }
        userMapper.updateUserFromRequest(userUpdateRequest, existingUser);
        UserEntity updatedUser = userRepository.save(existingUser);
        return userMapper.convertToUserResponse(updatedUser);
    }

    @Override
    @Transactional
    public void deleteUser(String userId) {
        if (!userRepository.existsById(userId)) {
            throw new UserNotFoundException("User not found with ID: " + userId);
        }
        userRepository.deleteById(userId);
    }

    @Override
    public boolean emailExists(String email) {
        return userRepository.existsByEmail(email);
    }

    @Override
    public boolean phoneExists(String phone) {
        return userRepository.existsByPhone(phone);
    }

    @Override
    public long getTotalUserCount() {
        return userRepository.count();
    }
}
