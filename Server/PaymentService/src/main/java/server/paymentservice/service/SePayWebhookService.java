package server.paymentservice.service;

import server.paymentservice.dto.request.SePayWebhookRequest;

public interface SePayWebhookService {

    SePayWebhookResult handleWebhook(SePayWebhookRequest request, String rawPayload);
}


