package com.ticketify.main.service;

import com.ticketify.main.dto.request.UserCreationRequest;
import com.ticketify.main.dto.request.UserRequest;
import com.ticketify.main.dto.request.UserUpdateRequest;
import com.ticketify.main.dto.response.GoogleUserInfo;
import com.ticketify.main.dto.response.UserResponse;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

@Service
public interface UserService {
    UserResponse createUser(UserCreationRequest userCreationRequest);
    UserResponse getUserById(String userId);
    UserResponse getUserByEmail(String email);
    UserResponse getUserByPhone(String phone);
    List<UserResponse> getAllUsers();
    Page<UserResponse> getAllUsers(Pageable pageable);
    Page<UserResponse> searchUsers(String searchTerm, Pageable pageable);
    UserResponse updateUser(String userId, UserUpdateRequest userRequest);
    void deleteUser(String userId);
    boolean emailExists(String email);
    boolean phoneExists(String phone);
    long getTotalUserCount();
}
