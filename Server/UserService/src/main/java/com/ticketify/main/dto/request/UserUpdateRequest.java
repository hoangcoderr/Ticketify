package com.ticketify.main.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserUpdateRequest {
    private String fullName;
    private String password;

    @Email(message = "Email should be valid")
    private String email;

    @Pattern(
            regexp = "^(\\+84|0)(3[2-9]|5[25689]|7[06-9]|8[1-689]|9[0-46-9])\\d{7}$",
            message = "Phone number should be valid"
    )
    private String phone;

}
