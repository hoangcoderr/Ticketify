package com.ticketify.event.dto.response;

import org.springframework.http.ResponseEntity;

public class ResponseFactory {

    private ResponseFactory() {};

    public static <T> ResponseEntity<BaseResponse<T>> ok(T data) {
        BaseResponse<T> response = new BaseResponse<>();
        response.setData(data);
        response.setStatus("100");
        response.setDescription("success");
        return ResponseEntity.ok(response);
    }
    
    public static <T> BaseResponse<T> success(String description, T data) {
        BaseResponse<T> response = new BaseResponse<>();
        response.setData(data);
        response.setStatus("100");
        response.setDescription(description);
        return response;
    }
    
    public static <T> BaseResponse<T> error(String status, String description) {
        BaseResponse<T> response = new BaseResponse<>();
        response.setStatus(status);
        response.setDescription(description);
        return response;
    }
}
