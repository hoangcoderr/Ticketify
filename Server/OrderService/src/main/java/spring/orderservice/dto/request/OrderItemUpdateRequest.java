package spring.orderservice.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderItemUpdateRequest {

    @NotBlank
    private String orderItemId;

    @Min(1)
    private Integer newQuantity;

}