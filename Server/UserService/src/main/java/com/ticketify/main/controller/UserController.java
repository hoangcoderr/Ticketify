package com.ticketify.main.controller;

import com.ticketify.main.dto.request.UserCreationRequest;
import com.ticketify.main.dto.request.UserRequest;
import com.ticketify.main.dto.response.BaseResponse;
import com.ticketify.main.dto.response.ResponseFactory;
import com.ticketify.main.dto.response.UserResponse;
import com.ticketify.main.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/v1/users")
public class UserController {

    private final UserService userService;
    @Autowired
    public UserController(UserService userService) {
        this.userService = userService;
    }
    @PostMapping("/signup")
    public ResponseEntity<UserResponse> signup(@RequestBody UserCreationRequest userCreationRequest){
        return ResponseEntity.ok(userService.createUser(userCreationRequest));
    }
    @GetMapping("/getUserById/{userId}")
    public ResponseEntity<UserResponse> getUserById(@PathVariable String userId){
        return ResponseEntity.ok(userService.getUserById(userId));
    }
    @GetMapping("/getUsers")
    public ResponseEntity<BaseResponse<List<UserResponse>>> getAllUsers(){
        return ResponseFactory.ok(userService.getAllUsers());
    }
    @DeleteMapping("/deleteUser/{userId}")
    public ResponseEntity<Void> deleteUser(@PathVariable String userId){
        userService.deleteUser(userId);
        return ResponseEntity.noContent().build();
    }
}
