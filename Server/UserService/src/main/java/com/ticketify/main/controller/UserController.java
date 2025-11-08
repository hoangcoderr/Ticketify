package com.ticketify.main.controller;

import com.ticketify.main.dto.request.UserCreationRequest;
import com.ticketify.main.dto.request.UserRequest;
import com.ticketify.main.dto.request.UserUpdateRequest;
import com.ticketify.main.dto.response.BaseResponse;
import com.ticketify.main.dto.response.ResponseFactory;
import com.ticketify.main.dto.response.UserResponse;
import com.ticketify.main.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/users")
public class UserController {

    private final UserService userService;

    @Autowired
    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("auth/signup")
    public ResponseEntity<BaseResponse<UserResponse>> signup(@RequestBody UserCreationRequest userCreationRequest){
        return ResponseFactory.ok(userService.createUser(userCreationRequest));
    }

    @GetMapping("/getUserById/{userId}")
    public ResponseEntity<BaseResponse<UserResponse>> getUserById(@PathVariable String userId){
        return ResponseFactory.ok(userService.getUserById(userId));
    }

    @GetMapping("/getUserByEmail/{email}")
    public ResponseEntity<BaseResponse<UserResponse>> getUserByEmail(@PathVariable String email){
        return ResponseFactory.ok(userService.getUserByEmail(email));
    }

    @GetMapping("/getUserByPhone/{phone}")
    public ResponseEntity<BaseResponse<UserResponse>> getUserByPhone(@PathVariable String phone){
        return ResponseFactory.ok(userService.getUserByPhone(phone));
    }

    @GetMapping("/getUsers")
    public ResponseEntity<BaseResponse<List<UserResponse>>> getAllUsers(){
        return ResponseFactory.ok(userService.getAllUsers());
    }

    @GetMapping("/getUsersPaginated")
    public ResponseEntity<BaseResponse<Page<UserResponse>>> getAllUsersPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("desc") ?
                Sort.by(sortBy).descending() :
                Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);
        Page<UserResponse> users = userService.getAllUsers(pageable);

        return ResponseFactory.ok(users);
    }

    @GetMapping("/searchUsers")
    public ResponseEntity<BaseResponse<Page<UserResponse>>> searchUsers(
            @RequestParam String searchTerm,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<UserResponse> users = userService.searchUsers(searchTerm, pageable);

        return ResponseFactory.ok(users);
    }

    @PutMapping("/updateUser/{userId}")
    public ResponseEntity<UserResponse> updateUser(
            @PathVariable String userId,
            @RequestBody UserUpdateRequest userUpdateRequest) {
        return ResponseEntity.ok(userService.updateUser(userId, userUpdateRequest));
    }

    @DeleteMapping("/deleteUser/{userId}")
    public ResponseEntity<Void> deleteUser(@PathVariable String userId){
        userService.deleteUser(userId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/existsByEmail/{email}")
    public ResponseEntity<BaseResponse<Boolean>> checkEmailExists(@PathVariable String email) {
        boolean exists = userService.emailExists(email);
        return ResponseFactory.ok(exists);
    }

    @GetMapping("/existsByPhone/{phone}")
    public ResponseEntity<BaseResponse<Boolean>> checkPhoneExists(@PathVariable String phone) {
        boolean exists = userService.phoneExists(phone);
        return ResponseFactory.ok(exists);
    }

    @GetMapping("/count")
    public ResponseEntity<BaseResponse<Long>> getTotalUserCount() {
        long count = userService.getTotalUserCount();
        return ResponseFactory.ok(count);
    }
}