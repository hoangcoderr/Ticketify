package server.paymentservice.service;

import server.paymentservice.dto.request.SePayCreateRequest;
import server.paymentservice.dto.response.SePayCreateResponse;

public interface SePayClient {
    SePayCreateResponse createPayment(SePayCreateRequest request);
}
