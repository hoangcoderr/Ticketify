package server.paymentservice.dto.response;

import lombok.Data;

@Data
public class BaseResponse<T> {
    private String status;
    private String description;
    private T data;

    public BaseResponse<T> withStatus(String status) {
        this.status = status;
        return this;
    }

    public BaseResponse<T> withDescription(String description) {
        this.description = description;
        return this;
    }

    public BaseResponse<T> withData(T data) {
        this.data = data;
        return this;
    }
}



