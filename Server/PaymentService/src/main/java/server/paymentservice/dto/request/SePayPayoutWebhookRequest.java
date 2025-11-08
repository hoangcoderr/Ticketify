package server.paymentservice.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.math.BigDecimal;

/**
 * DTO cho webhook từ SePay khi rút tiền hoàn tất
 */
@Data
public class SePayPayoutWebhookRequest {

    /**
     * ID giao dịch rút tiền từ SePay
     */
    @JsonProperty("payoutTransactionId")
    private String payoutTransactionId;

    /**
     * Mã tham chiếu rút tiền (payoutReferenceCode đã gửi lên SePay)
     */
    @JsonProperty("payoutReferenceCode")
    private String payoutReferenceCode;

    /**
     * Số tiền đã chuyển
     */
    @JsonProperty("payoutAmount")
    private BigDecimal payoutAmount;

    /**
     * Đơn vị tiền tệ
     */
    private String currency;

    /**
     * Trạng thái rút tiền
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

    /**
     * Số tài khoản ngân hàng (đã được che)
     */
    @JsonProperty("maskedBankAccount")
    private String maskedBankAccount;

    /**
     * Tên ngân hàng
     */
    @JsonProperty("bankName")
    private String bankName;
}
