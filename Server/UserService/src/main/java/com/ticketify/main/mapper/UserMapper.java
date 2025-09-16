package com.ticketify.main.mapper;

import com.ticketify.main.dto.request.UserCreationRequest;
import com.ticketify.main.dto.request.UserRequest;
import com.ticketify.main.dto.request.UserUpdateRequest;
import com.ticketify.main.dto.response.UserResponse;
import com.ticketify.main.entity.UserEntity;
import com.ticketify.main.repository.UserRepository;
import org.apache.catalina.mapper.Mapper;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {
    private final UserRepository userRepository;
    private final ModelMapper mapper;
    @Autowired
    public UserMapper(UserRepository userRepository, ModelMapper mapper) {
        this.userRepository = userRepository;
        this.mapper = mapper;
    }
    public UserEntity convertToUserEntity(UserCreationRequest userCreationRequest) {
        return mapper.map(userCreationRequest, UserEntity.class);
    }
    public UserResponse convertToUserResponse(UserEntity userEntity) {
        UserResponse userResponse = mapper.map(userEntity, UserResponse.class);
        userResponse.setUserId(userEntity.getUserId());
        return userResponse;
    }
    public void updateUserFromRequest(UserUpdateRequest request, UserEntity entity) {
        if (request.getFullName() != null) {
            entity.setFullName(request.getFullName());
        }
        if (request.getPhone() != null) {
            entity.setPhone(request.getPhone());
        }
    }
}
