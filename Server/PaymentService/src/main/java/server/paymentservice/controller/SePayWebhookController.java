package server.paymentservice.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import server.paymentservice.config.SePayProperties;
import server.paymentservice.dto.request.SePayWebhookRequest;
import server.paymentservice.dto.response.BaseResponse;
import server.paymentservice.service.SePayWebhookResult;
import server.paymentservice.service.SePayWebhookService;
import server.paymentservice.util.RequestDigestUtil;

@RestController
@RequestMapping("/api/payments/sepay")
@RequiredArgsConstructor
@Slf4j
public class SePayWebhookController {

    private static final String HEADER_AUTHORIZATION = "Authorization";
    private static final String APIKEY_PREFIX = "Apikey ";

    private final SePayWebhookService sePayWebhookService;
    private final SePayProperties sePayProperties;
    private final ObjectMapper objectMapper;

    @PostMapping("/webhook")
    public ResponseEntity<BaseResponse<WebhookAck>> handleWebhook(@RequestBody String rawBody,
                                                                  HttpServletRequest httpServletRequest) {

        validateApiKey(httpServletRequest);

        log.debug("SePay webhook raw body hash={}", RequestDigestUtil.sha256(rawBody));

        SePayWebhookRequest request = parsePayload(rawBody);

        SePayWebhookResult result = sePayWebhookService.handleWebhook(request, rawBody);
        HttpStatus status = (result == SePayWebhookResult.PROCESSED || result == SePayWebhookResult.DUPLICATE)
                ? HttpStatus.CREATED
                : HttpStatus.OK;
        return ResponseEntity.status(status).body(successResponse(result));
    }

    private void validateApiKey(HttpServletRequest request) {
        String configuredKey = sePayProperties.getWebhook().getApiKey();
        if (!StringUtils.hasText(configuredKey)) {
            if (sePayProperties.getWebhook().isAllowMissingApiKey()) {
                log.warn("SePay webhook API key not configured. Allowing request because allowMissingApiKey=true");
                return;
            }
            throw new IllegalArgumentException("SePay webhook API key not configured");
        }

        String header = request.getHeader(HEADER_AUTHORIZATION);
        if (!StringUtils.hasText(header) || !header.startsWith(APIKEY_PREFIX)) {
            throw new IllegalArgumentException("Missing Authorization Apikey header");
        }

        String incomingKey = header.substring(APIKEY_PREFIX.length());
        if (!configuredKey.equals(incomingKey)) {
            throw new IllegalArgumentException("Invalid SePay API key");
        }
    }

    private BaseResponse<WebhookAck> successResponse(SePayWebhookResult result) {
        BaseResponse<WebhookAck> response = new BaseResponse<>();
        response.setStatus("100");
        response.setDescription("success");
        response.setData(new WebhookAck(true, result.name()));
        return response;
    }

    private SePayWebhookRequest parsePayload(String rawBody) {
        try {
            return objectMapper.readValue(rawBody, SePayWebhookRequest.class);
        } catch (JsonProcessingException e) {
            throw new IllegalArgumentException("Invalid webhook payload", e);
        }
    }

    private record WebhookAck(boolean success, String result) {}
}


