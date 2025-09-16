package com.ticketify.main.service.Impl;

import com.ticketify.main.dto.request.UserCreationRequest;
import com.ticketify.main.dto.request.UserRequest;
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
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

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
