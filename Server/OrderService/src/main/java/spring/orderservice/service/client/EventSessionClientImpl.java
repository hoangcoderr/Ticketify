package spring.orderservice.service.client;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import spring.orderservice.dto.client.BaseResponse;
import spring.orderservice.dto.client.EventSessionResponse;
import spring.orderservice.exception.IntegrationException;
import spring.orderservice.exception.InvalidRequestException;

import java.time.Duration;

@Component
@Slf4j
public class EventSessionClientImpl implements EventSessionClient {
    private final WebClient webClient;
    private final ParameterizedTypeReference<BaseResponse<EventSessionResponse>> EVENT_SESSION_RESPONSE =
            new ParameterizedTypeReference<>() {};

    private final ParameterizedTypeReference<BaseResponse<Object>> ERROR_RESPONSE =
            new ParameterizedTypeReference<>() {};

    private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(30); // Tăng timeout lên 30s

    /**
     * Sử dụng gatewayWebClient để gọi qua API Gateway.
     * Headers X-User-* sẽ được tự động thêm vào từ RequestContext.
     */
    public EventSessionClientImpl(@Qualifier("gatewayWebClient") WebClient webClient) {
        this.webClient = webClient;
    }

    @Override
    public EventSessionResponse getEventSessionDetails(String sessionId) {
        log.info("Gọi EventService: getEventSessionDetails cho Session ID: {}", sessionId);
        try{
            BaseResponse<EventSessionResponse> response = webClient.get()
                    .uri("/api/events/sessions/{sessionId}", sessionId)
                    .retrieve()
                    .bodyToMono(EVENT_SESSION_RESPONSE)
                    .timeout(REQUEST_TIMEOUT)
                    .block();
            if (response == null || response.getData() == null) {
                throw new IntegrationException("EventService", "Phản hồi không hợp lệ khi lấy thông tin session.");
            }
            return response.getData();

        } catch (WebClientResponseException e) {
            throw handleWebClientError(e, "getEventSessionDetails");
        } catch (Exception e) {
            throw new IntegrationException("EventService", e.getMessage());
        }
    }

    private RuntimeException handleWebClientError(WebClientResponseException e, String operation) {
        HttpStatusCode status = e.getStatusCode();
        String errorBody = e.getResponseBodyAsString();
        BaseResponse<?> errorResponse = null;
        try {
            errorResponse = e.getResponseBodyAs(ERROR_RESPONSE);
        } catch (Exception parseEx) {
            log.warn("Không thể parse body lỗi từ EventService: {}", errorBody, parseEx);
        }
        String errorMessage = (errorResponse != null && errorResponse.getDescription() != null)
                ? errorResponse.getDescription()
                : "Lỗi không xác định";
        if (status == HttpStatusCode.valueOf(404)) {
            return new InvalidRequestException("Không tìm thấy phiên sự kiện.");
        }
        if (status == HttpStatusCode.valueOf(400)) {
            return new InvalidRequestException(errorMessage);
        }
        return new IntegrationException("EventService", "Lỗi máy chủ " + status + ": " + errorMessage);
    }
}
