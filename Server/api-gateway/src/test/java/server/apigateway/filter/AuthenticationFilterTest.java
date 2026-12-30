package server.apigateway.filter;

import org.junit.jupiter.api.Test;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.http.HttpStatus;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import reactor.core.publisher.Mono;
import server.apigateway.config.RouteValidator;
import server.apigateway.security.JwtUtils;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

class AuthenticationFilterTest {
    private final JwtUtils jwt = mock(JwtUtils.class);
    private final RouteValidator routes = mock(RouteValidator.class);
    private final GatewayFilterChain chain = mock(GatewayFilterChain.class);
    private final String key = UUID.randomUUID().toString();

    @Test
    void rejectsBlankConfiguration() {
        assertThrows(IllegalArgumentException.class, () -> new AuthenticationFilter(jwt, routes, " "));
    }

    @Test
    void acceptsTheConfiguredInternalKey() {
        var exchange = request(key);
        when(chain.filter(exchange)).thenReturn(Mono.empty());
        new AuthenticationFilter(jwt, routes, key).filter(exchange, chain).block();
        verify(chain).filter(exchange);
    }

    @Test
    void rejectsAnUnrelatedKeyWithoutUserCredentials() {
        var exchange = request(UUID.randomUUID().toString());
        new AuthenticationFilter(jwt, routes, key).filter(exchange, chain).block();
        assertEquals(HttpStatus.UNAUTHORIZED, exchange.getResponse().getStatusCode());
        verifyNoInteractions(chain);
    }

    private MockServerWebExchange request(String value) {
        return MockServerWebExchange.from(MockServerHttpRequest.get("/internal-test")
                .header("X-Internal-API-Key", value));
    }
}
