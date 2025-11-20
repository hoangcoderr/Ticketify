package server.paymentservice.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import server.paymentservice.entity.PayoutStatus;

@Data
public class PayoutStatusUpdateRequest {

    @NotNull(message = "Trạng thái mới là bắt buộc")
    private PayoutStatus status;

    @Size(max = 1000, message = "Ghi chú không được vượt quá 1000 ký tự")
    private String note;
}

