package server.paymentservice.service;

import server.paymentservice.dto.request.SePayWebhookRequest;

public interface SePayWebhookService {

    void handleWebhook(SePayWebhookRequest request, String rawPayload);
}


