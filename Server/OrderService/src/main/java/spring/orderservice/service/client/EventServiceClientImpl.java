package spring.orderservice.service.client;

import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import spring.orderservice.dto.client.BaseResponse;
import spring.orderservice.dto.client.EventSessionResponse;
import spring.orderservice.exception.IntegrationException;
import spring.orderservice.exception.InvalidRequestException;
import spring.orderservice.exception.InventoryNotAvailableException;

import java.time.Duration;

@Component
@Slf4j
public class EventServiceClientImpl implements EventServiceClient {
    private final WebClient webClient;
    private final ParameterizedTypeReference<BaseResponse<EventSessionResponse>> EVENT_INFO_RESPONSE =
            new ParameterizedTypeReference<>() {};
    private final ParameterizedTypeReference<BaseResponse<Object>> ERROR_RESPONSE =
            new ParameterizedTypeReference<>() {};
    private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(10);

    public EventServiceClientImpl(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.baseUrl("http://event-service").build();
    }

    @Override
    public EventSessionResponse getEventInfo(String ticketTypeId) {
        try{
            BaseResponse<EventSessionResponse> response = webClient.get()
                    .uri("/api/events/getById/{eventId}", ticketTypeId)
                    .retrieve()
                    .bodyToMono(EVENT_INFO_RESPONSE)
                    .timeout(REQUEST_TIMEOUT)
                    .block();

            if (response == null || !"100".equals(response.getStatus())) {
                throw new IntegrationException("EventService", "Phản hồi không hợp lệ khi lấy thông tin sự kiện.");
            }
            return response.getData();

        } catch (WebClientResponseException e) {
            throw handleWebClientError(e, "getEventInfo");
        } catch (Exception e) {
            throw new IntegrationException("EventService", e.getMessage());
        }
    }
    private RuntimeException handleWebClientError(WebClientResponseException e, String operation) {
        HttpStatusCode status = e.getStatusCode();
        String errorBody = e.getResponseBodyAsString();

        // Cố gắng parse body lỗi sang cấu trúc BaseResponse
        BaseResponse<?> errorResponse = null;
        try {
            // Sử dụng bodyToMono để WebClient tự parse lỗi dựa trên Jackson
            errorResponse = e.getResponseBodyAs(ERROR_RESPONSE);
        } catch (Exception parseEx) {
            log.warn("Không thể parse body lỗi từ EventService: {}", errorBody, parseEx);
        }

        String errorMessage = (errorResponse != null && errorResponse.getDescription() != null)
                ? errorResponse.getDescription()
                : "Lỗi không xác định";
        String errorCode = (errorResponse != null && errorResponse.getStatus() != null)
                ? errorResponse.getStatus()
                : "UNKNOWN_ERROR";
        if (status == HttpStatusCode.valueOf(422)) {
            if ("Error".equals(errorCode)) {
                return new InventoryNotAvailableException(errorMessage);
            }
            return new InvalidRequestException(errorMessage); // Lỗi nghiệp vụ khác
        }

        // 400: Yêu cầu không hợp lệ
        if (status == HttpStatusCode.valueOf(400)) {
            return new InvalidRequestException(errorMessage);
        }
        if (status == HttpStatusCode.valueOf(404)) {
            return new InvalidRequestException(errorMessage);
        }

        // Các lỗi 5xx (lỗi server của EventService)
        return new IntegrationException("EventService", "Lỗi máy chủ " + status + ": " + errorMessage);
    }
}
