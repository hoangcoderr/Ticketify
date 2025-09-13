package com.ticketify.main.service.Impl;

import com.ticketify.main.dto.request.UserRequest;
import com.ticketify.main.dto.response.UserResponse;
import com.ticketify.main.mapper.UserMapper;
import com.ticketify.main.repository.UserRepository;
import com.ticketify.main.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Service
public class UserServiceImpl implements UserService {
    private final UserRepository userRepository;
    private final UserMapper userMapper;

    @Autowired
    public UserServiceImpl(UserRepository userRepository, UserMapper userMapper) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
    }

    @Override
    public UserResponse createUser(UserRequest UserRequest) {
        return null;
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
