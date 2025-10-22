package spring.orderservice.dto.client;

import lombok.Data;

// 1. DTO Wrapper chuẩn
@Data
public class BaseResponse<T> {
    private String status;
    private String description;
    private T data;
}
