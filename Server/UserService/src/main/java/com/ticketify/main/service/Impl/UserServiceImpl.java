package com.ticketify.main.service.Impl;

import com.ticketify.main.dto.request.UserCreationRequest;
import com.ticketify.main.dto.request.UserRequest;
import com.ticketify.main.dto.response.UserResponse;
import com.ticketify.main.entity.UserEntity;
import com.ticketify.main.mapper.UserMapper;
import com.ticketify.main.repository.UserRepository;
import com.ticketify.main.service.UserService;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Service
public class UserServiceImpl implements UserService {
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public UserServiceImpl(UserRepository userRepository, UserMapper userMapper, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public UserResponse createUser(UserCreationRequest  userCreationRequest) {
        if (userRepository.existsByEmail(userCreationRequest.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        if (userCreationRequest.getEmail() == null || userCreationRequest.getEmail().isEmpty()) {
            throw new IllegalArgumentException("Please provide a valid email");
        }
        // bắt thêm cái valid email
        UserEntity userEntity = userMapper.convertToUserEntity(userCreationRequest);
        userEntity.setPassword(passwordEncoder.encode(userCreationRequest.getPassword()));
        return userMapper.convertToUserResponse(userRepository.save(userEntity));
    }

    @Override
    public UserResponse getUserById(String userId) {
        return null;
    }

    @Override
    public List<UserResponse> getAllUsers() {
        return List.of();
    }

    @Override
    public UserResponse updateUser(String userId, UserRequest UserRequest) {
        return null;
    }

    @Override
    public void deleteUser(String userId) {

    }
}
