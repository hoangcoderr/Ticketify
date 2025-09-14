package com.ticketify.main.service;

import com.ticketify.main.dto.request.UserCreationRequest;
import com.ticketify.main.dto.request.UserRequest;
import com.ticketify.main.dto.response.UserResponse;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public interface UserService {
UserResponse createUser(UserCreationRequest userCreationRequest);
UserResponse getUserById(String userId);
List<UserResponse> getAllUsers();
UserResponse updateUser(String userId, UserRequest UserRequest);
void deleteUser(String userId);
}
