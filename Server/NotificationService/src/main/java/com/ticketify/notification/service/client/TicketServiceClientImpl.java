package com.ticketify.notification.service.client;

import com.ticketify.notification.service.client.BaseResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.time.Duration;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Component
@Slf4j
public class TicketServiceClientImpl implements TicketServiceClient {

    private final WebClient webClient;
    private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(10);
    private final ParameterizedTypeReference<BaseResponse<List<TicketResponse>>> TICKETS_RESPONSE =
            new ParameterizedTypeReference<>() {};

    public TicketServiceClientImpl(@Qualifier("gatewayWebClient") WebClient webClient) {
        // Sử dụng gatewayWebClient để gọi qua API Gateway
        this.webClient = webClient;
        log.info("TicketServiceClient initialized with API Gateway");
    }

    @Override
    public List<TicketResponse> getTicketsByOrder(String orderId) {
        try {
            log.info("🔍 Calling TicketService API: GET /api/tickets/orders/{}", orderId);
            
            BaseResponse<List<TicketResponse>> response = webClient.get()
                    .uri("/api/tickets/orders/{orderId}", orderId)
                    .retrieve()
                    .onStatus(HttpStatusCode::isError, clientResponse -> {
                        log.error("❌ TicketService returned error status: {} for order: {}", 
                                clientResponse.statusCode(), orderId);
                        try {
                            String errorBody = clientResponse.bodyToMono(String.class).block(Duration.ofSeconds(2));
                            log.error("Error response body: {}", errorBody);
                        } catch (Exception e) {
                            log.error("Could not read error body", e);
                        }
                        return clientResponse.createException();
                    })
                    .bodyToMono(TICKETS_RESPONSE)
                    .timeout(REQUEST_TIMEOUT)
                    .block();

            if (response == null) {
                log.error("❌ TicketService returned null response for order: {}", orderId);
                return Collections.emptyList();
            }
            
            log.info("TicketService response status: {}, description: {}", 
                    response.getStatus(), response.getDescription());

            if (!"100".equals(response.getStatus())) {
                log.warn("⚠️ TicketService returned non-success status: {} for order: {}. Description: {}", 
                        response.getStatus(), orderId, response.getDescription());
                return Collections.emptyList();
            }

            List<TicketResponse> tickets = response.getData();
            if (tickets == null) {
                log.warn("⚠️ TicketService returned null data for order: {}", orderId);
                return Collections.emptyList();
            }
            
            log.info("✅ Successfully retrieved {} tickets for order: {}", tickets.size(), orderId);
            if (tickets.size() > 0) {
                log.info("Ticket IDs: {}", tickets.stream()
                        .map(TicketResponse::getId)
                        .collect(Collectors.joining(", ")));
            }
            return tickets;

        } catch (WebClientResponseException.NotFound e) {
            log.warn("⚠️ No tickets found for order: {} (404 Not Found)", orderId);
            return Collections.emptyList();
        } catch (WebClientResponseException e) {
            log.error("❌ WebClient error calling TicketService for order {}: Status={}, Message={}", 
                    orderId, e.getStatusCode(), e.getMessage());
            try {
                String errorBody = e.getResponseBodyAsString();
                log.error("Error response body: {}", errorBody != null ? errorBody.substring(0, Math.min(500, errorBody.length())) : "null");
            } catch (Exception ex) {
                log.error("Could not read error body", ex);
            }
            return Collections.emptyList();
        } catch (Exception e) {
            log.error("❌ Unexpected error calling TicketService for order {}: {}", orderId, e.getMessage(), e);
            return Collections.emptyList();
        }
    }
    
    @Override
    public String getTicketQrCodeImage(String ticketId) {
        try {
            log.info("🔍 Calling TicketService API: GET /api/tickets/{}/qr-code?withImage=true", ticketId);
            
            // Gọi API GET /api/tickets/{ticketId}/qr-code?withImage=true
            BaseResponse<TicketQrCodeResponse> response = webClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/api/tickets/{ticketId}/qr-code")
                            .queryParam("withImage", "true")
                            .build(ticketId))
                    .retrieve()
                    .onStatus(HttpStatusCode::isError, clientResponse -> {
                        log.error("❌ TicketService returned error status: {} for ticket QR code: {}", 
                                clientResponse.statusCode(), ticketId);
                        try {
                            String errorBody = clientResponse.bodyToMono(String.class).block(Duration.ofSeconds(2));
                            log.error("Error response body: {}", errorBody);
                        } catch (Exception e) {
                            log.error("Could not read error body", e);
                        }
                        return clientResponse.createException();
                    })
                    .bodyToMono(new ParameterizedTypeReference<BaseResponse<TicketQrCodeResponse>>() {})
                    .timeout(REQUEST_TIMEOUT)
                    .block();

            if (response == null) {
                log.error("❌ TicketService returned null response for ticket QR code: {}", ticketId);
                return null;
            }
            
            log.info("TicketService QR code response status: {}, description: {}", 
                    response.getStatus(), response.getDescription());

            if (!"100".equals(response.getStatus())) {
                log.warn("⚠️ TicketService returned non-success status: {} for ticket QR code: {}. Description: {}", 
                        response.getStatus(), ticketId, response.getDescription());
                return null;
            }

            TicketQrCodeResponse qrCodeData = response.getData();
            if (qrCodeData == null) {
                log.warn("⚠️ TicketService returned null data for ticket QR code: {}", ticketId);
                return null;
            }
            
            if (qrCodeData.getQrImageBase64() == null || qrCodeData.getQrImageBase64().isEmpty()) {
                log.warn("⚠️ TicketService returned null or empty QR code image for ticket: {}", ticketId);
                return null;
            }
            
            String qrImage = qrCodeData.getQrImageBase64();
            log.info("✅ Retrieved QR code image for ticket: {} (length: {} chars, starts with: {})", 
                    ticketId, qrImage.length(), 
                    qrImage.length() > 50 ? qrImage.substring(0, 50) + "..." : qrImage);
            return qrImage;

        } catch (WebClientResponseException.NotFound e) {
            log.warn("⚠️ QR code not found for ticket: {} (404 Not Found)", ticketId);
            return null;
        } catch (WebClientResponseException e) {
            log.error("❌ WebClient error calling TicketService for QR code of ticket {}: Status={}, Message={}", 
                    ticketId, e.getStatusCode(), e.getMessage());
            try {
                String errorBody = e.getResponseBodyAsString();
                log.error("Error response body: {}", errorBody != null ? errorBody.substring(0, Math.min(500, errorBody.length())) : "null");
            } catch (Exception ex) {
                log.error("Could not read error body", ex);
            }
            return null;
        } catch (Exception e) {
            log.error("❌ Unexpected error calling TicketService for QR code image of ticket {}: {}", 
                    ticketId, e.getMessage(), e);
            return null;
        }
    }
    
    /**
     * DTO để nhận response từ TicketService QR code API
     */
    @lombok.Data
    @lombok.NoArgsConstructor
    @lombok.AllArgsConstructor
    private static class TicketQrCodeResponse {
        private String ticketId;
        private String qrImageBase64;
        private String qrPayload;
    }
}

