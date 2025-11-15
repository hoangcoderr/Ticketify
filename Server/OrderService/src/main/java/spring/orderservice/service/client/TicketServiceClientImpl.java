package spring.orderservice.service.client;


import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import spring.orderservice.dto.client.*;
import spring.orderservice.exception.IntegrationException;
import spring.orderservice.exception.InvalidRequestException;
import spring.orderservice.exception.InventoryNotAvailableException;

import java.time.Duration;

@Component
@Slf4j
public class TicketServiceClientImpl implements TicketServiceClient{
    private final WebClient webClient;
    private final ParameterizedTypeReference<BaseResponse<TicketTypeDetailResponse>> TICKET_TYPE_RESPONSE =
            new ParameterizedTypeReference<>() {};
    private final ParameterizedTypeReference<BaseResponse<ReservationGroupResponse>> RESERVATION_GROUP_RESPONSE =
            new ParameterizedTypeReference<>() {};
    private final ParameterizedTypeReference<BaseResponse<Object>> ERROR_RESPONSE =
            new ParameterizedTypeReference<>() {};
    private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(30); // Tăng timeout lên 30s
    
    /**
     * Sử dụng gatewayWebClient để gọi qua API Gateway.
     * Headers X-User-* sẽ được tự động thêm vào từ RequestContext.
     */
    public TicketServiceClientImpl(@Qualifier("gatewayWebClient") WebClient webClient) {
        this.webClient = webClient;
    }

    @Override
    public TicketTypeDetailResponse getTicketTypeDetails(String ticketTypeId) {
        try {
            BaseResponse<TicketTypeDetailResponse> response = webClient.get()
                    .uri("/api/ticket-types/{ticketTypeId}", ticketTypeId)
                    .retrieve()
                    .bodyToMono(TICKET_TYPE_RESPONSE)
                    .timeout(REQUEST_TIMEOUT)
                    .block();

            if (response == null || !"100".equals(response.getStatus())) {
                throw new IntegrationException("TicketService", "Phản hồi không hợp lệ khi lấy chi tiết vé.");
            }
            return response.getData();

        } catch (WebClientResponseException e) {
            throw handleWebClientError(e, "getTicketTypeDetails");
        } catch (Exception e) {
            log.error("Lỗi giao tiếp (chung) với TicketService khi gọi getTicketTypeDetails: {}", e.getMessage());
            throw new IntegrationException("TicketService", e.getMessage());
        }
    }

    @Override
    public ReservationGroupResponse createReservation(ReservationGroupCreateRequest request) {
        log.info("Gọi TicketService: createReservation cho user: {}", request.getUserId());
        try {
            BaseResponse<ReservationGroupResponse> response = webClient.post()
                    .uri("/api/reservations")
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(RESERVATION_GROUP_RESPONSE)
                    .timeout(REQUEST_TIMEOUT)
                    .block();

            if (response == null || !"100".equals(response.getStatus())) {
                throw new IntegrationException("TicketService", "Phản hồi không hợp lệ khi tạo giữ chỗ.");
            }
            return response.getData();

        } catch (WebClientResponseException e) {
            throw handleWebClientError(e, "createReservation");
        } catch (Exception e) {
            log.error("Lỗi giao tiếp (chung) với TicketService khi gọi createReservation: {}", e.getMessage());
            throw new IntegrationException("TicketService", e.getMessage());
        }
    }

    @Override
    public void cancelReservation(String reservationGroupId, ReservationGroupCancelRequest request) {
        log.info("Gọi TicketService: cancelReservation cho group: {}", reservationGroupId);
        try {
            webClient.post()
                    .uri("/api/reservations/{groupId}/cancel", reservationGroupId)
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(Void.class)
                    .timeout(REQUEST_TIMEOUT)
                    .block();

        } catch (WebClientResponseException e) {
            throw handleWebClientError(e, "cancelReservation");
        } catch (Exception e) {
            log.error("Lỗi giao tiếp (chung) với TicketService khi gọi cancelReservation: {}", e.getMessage());
            throw new IntegrationException("TicketService", e.getMessage());
        }
    }

    @Override
    public void convertReservation(String reservationGroupId, ReservationGroupConvertRequest request) {
        try {
            webClient.post()
                    .uri("/api/reservations/{groupId}/convert", reservationGroupId)
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(Void.class)
                    .timeout(REQUEST_TIMEOUT)
                    .block();

        } catch (WebClientResponseException e) {
            throw handleWebClientError(e, "convertReservation");
        } catch (Exception e) {
            log.error("Lỗi giao tiếp (chung) với TicketService khi gọi convertReservation: {}", e.getMessage());
            throw new IntegrationException("TicketService", e.getMessage());
        }
    }

    /**
     * Hàm helper trung tâm để xử lý lỗi từ TicketService.
     * Nó đọc body của lỗi và map sang Exception của OrderService.
     */
    private RuntimeException handleWebClientError(WebClientResponseException e, String operation) {
        HttpStatusCode status = e.getStatusCode();
        String errorBody = e.getResponseBodyAsString();
        
        log.error("Lỗi khi gọi TicketService (operation: {}): Status={}, Body={}", 
                operation, status, errorBody != null ? errorBody.substring(0, Math.min(500, errorBody.length())) : "null");

        // Cố gắng parse body lỗi sang cấu trúc BaseResponse
        BaseResponse<?> errorResponse = null;
        try {
            // Kiểm tra nếu body là HTML (thường là error page từ load balancer)
            if (errorBody != null && (errorBody.contains("<html") || errorBody.contains("LoadBalancer"))) {
                log.error("TicketService không khả dụng. Có thể service chưa chạy hoặc chưa đăng ký với Eureka.");
                return new IntegrationException("TicketService", 
                    "TicketService không khả dụng. Vui lòng kiểm tra service đã chạy và đăng ký với Eureka chưa.");
            }
            
            // Sử dụng bodyToMono để WebClient tự parse lỗi dựa trên Jackson
            errorResponse = e.getResponseBodyAs(ERROR_RESPONSE);
        } catch (Exception parseEx) {
            log.warn("Không thể parse body lỗi từ TicketService: {}", 
                    errorBody != null ? errorBody.substring(0, Math.min(200, errorBody.length())) : "null", parseEx);
        }

        String errorMessage = (errorResponse != null && errorResponse.getDescription() != null)
                ? errorResponse.getDescription()
                : (errorBody != null && !errorBody.isEmpty() ? errorBody.substring(0, Math.min(200, errorBody.length())) : "Lỗi không xác định");
        String errorCode = (errorResponse != null && errorResponse.getStatus() != null)
                ? errorResponse.getStatus()
                : "UNKNOWN_ERROR";

        // 422: Lỗi nghiệp vụ (hết vé)
        if (status == HttpStatusCode.valueOf(422)) {
            if ("INSUFFICIENT_TICKET_QUANTITY".equals(errorCode)) {
                return new InventoryNotAvailableException(errorMessage);
            }
            return new InvalidRequestException(errorMessage); // Lỗi nghiệp vụ khác
        }

        // 400: Yêu cầu không hợp lệ
        if (status == HttpStatusCode.valueOf(400)) {
            return new InvalidRequestException(errorMessage);
        }

        // 404: Không tìm thấy (vé, reservation)
        if (status == HttpStatusCode.valueOf(404)) {
            return new InvalidRequestException(errorMessage);
        }

        // Các lỗi 5xx (lỗi server của TicketService)
        return new IntegrationException("TicketService", "Lỗi máy chủ " + status + ": " + errorMessage);
    }
}
