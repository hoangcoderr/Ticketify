package server.paymentservice.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.math.BigDecimal;

/**
 * DTO cho webhook từ SePay khi refund hoàn tất
 */
@Data
public class SePayRefundWebhookRequest {

    /**
     * ID giao dịch hoàn tiền từ SePay
     */
    @JsonProperty("refundTransactionId")
    private String refundTransactionId;

    /**
     * ID giao dịch thanh toán gốc
     */
    @JsonProperty("originalTransactionId")
    private String originalTransactionId;

    /**
     * Mã tham chiếu hoàn tiền (refundReferenceCode đã gửi lên SePay)
     */
    @JsonProperty("refundReferenceCode")
    private String refundReferenceCode;

    /**
     * Số tiền đã hoàn
     */
    @JsonProperty("refundAmount")
    private BigDecimal refundAmount;

    /**
     * Đơn vị tiền tệ
     */
    private String currency;

    /**
     * Trạng thái hoàn tiền
     * - COMPLETED: Hoàn tất
     * - FAILED: Thất bại
     */
    private String status;

    /**
     * Thông báo từ SePay
     */
    private String message;

    /**
     * Mã lỗi (nếu có)
     */
    @JsonProperty("errorCode")
    private String errorCode;

    /**
     * Thời gian hoàn tất (ISO 8601)
     */
    @JsonProperty("completedAt")
    private String completedAt;
}
