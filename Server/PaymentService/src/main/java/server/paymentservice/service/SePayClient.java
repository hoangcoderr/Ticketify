package server.paymentservice.service;

import server.paymentservice.dto.request.SePayCreateRequest;
import server.paymentservice.dto.request.SePayPayoutRequest;
import server.paymentservice.dto.request.SePayRefundRequest;
import server.paymentservice.dto.response.SePayCreateResponse;
import server.paymentservice.dto.response.SePayPayoutResponse;
import server.paymentservice.dto.response.SePayRefundResponse;

public interface SePayClient {
    SePayCreateResponse createPayment(SePayCreateRequest request);
    
    /**
     * Tạo yêu cầu hoàn tiền qua SePay API
     * @param request thông tin hoàn tiền
     * @return response từ SePay (bao gồm refundTransactionId và status=PENDING)
     */
    SePayRefundResponse createRefund(SePayRefundRequest request);
    
    /**
     * Tạo yêu cầu rút tiền (chuyển khoản) qua SePay API
     * @param request thông tin rút tiền
     * @return response từ SePay (bao gồm payoutTransactionId và status=PROCESSING)
     */
    SePayPayoutResponse createPayout(SePayPayoutRequest request);
}
