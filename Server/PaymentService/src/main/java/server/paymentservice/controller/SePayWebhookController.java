package server.paymentservice.controller;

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
import server.paymentservice.service.SePayWebhookService;
import server.paymentservice.util.RequestDigestUtil;

import java.io.BufferedReader;
import java.io.IOException;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/payments/sepay")
@RequiredArgsConstructor
@Slf4j
public class SePayWebhookController {

    private static final String HEADER_AUTHORIZATION = "Authorization";
    private static final String APIKEY_PREFIX = "Apikey ";

    private final SePayWebhookService sePayWebhookService;
    private final SePayProperties sePayProperties;

    @PostMapping("/webhook")
    public ResponseEntity<BaseResponse<WebhookAck>> handleWebhook(@RequestBody SePayWebhookRequest request,
                                                                  HttpServletRequest httpServletRequest) throws IOException {

        validateApiKey(httpServletRequest);

        String rawBody = extractRawBody(httpServletRequest);
        log.debug("SePay webhook raw body hash={}", RequestDigestUtil.sha256(rawBody));

        sePayWebhookService.handleWebhook(request, rawBody);

        BaseResponse<WebhookAck> response = new BaseResponse<>();
        response.setStatus("100");
        response.setDescription("success");
        response.setData(new WebhookAck(true));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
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

    private String extractRawBody(HttpServletRequest request) throws IOException {
        String cached = (String) request.getAttribute("CACHED_BODY");
        if (cached != null) {
            return cached;
        }
        try (BufferedReader reader = request.getReader()) {
            String body = reader.lines().collect(Collectors.joining());
            request.setAttribute("CACHED_BODY", body);
            return body;
        }
    }

    private record WebhookAck(boolean success) {}
}


