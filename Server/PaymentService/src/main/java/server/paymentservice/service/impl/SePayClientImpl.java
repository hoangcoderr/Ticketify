package server.paymentservice.service.impl;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import server.paymentservice.config.SePayProperties;
import server.paymentservice.dto.request.SePayCreateRequest;
import server.paymentservice.dto.response.SePayCreateResponse;
import server.paymentservice.service.SePayClient;

@Component
@Slf4j
public class SePayClientImpl implements SePayClient {

    private final WebClient webClient;
    private final SePayProperties sePayProperties;

    public SePayClientImpl(WebClient.Builder webClientBuilder, SePayProperties sePayProperties) {
        this.sePayProperties = sePayProperties;
        this.webClient = webClientBuilder
                .baseUrl(sePayProperties.getApi().getBaseUrl())
                .build();
    }

    @Override
    public SePayCreateResponse createPayment(SePayCreateRequest request) {
        try {
            log.info("Gọi SePay API: createPayment cho ref: {}", request.getReferenceCode());

            return webClient.post()
                    .uri("/api/payments/create")
                    .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                    .header("X-Api-Key", sePayProperties.getApi().getKey())
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(SePayCreateResponse.class)
                    .block();

        } catch (Exception e) {
            log.error("Lỗi khi gọi SePay createPayment: {}", e.getMessage());
            throw new RuntimeException("Không thể tạo giao dịch SePay", e);
        }
    }

}
