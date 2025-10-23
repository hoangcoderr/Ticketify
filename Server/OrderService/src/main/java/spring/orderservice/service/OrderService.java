package spring.orderservice.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import server.commonevents.events.evencommon.PaymentFailedEvent;
import server.commonevents.events.evencommon.PaymentSucceededEvent;
import spring.orderservice.dto.request.CancelOrderRequest;
import spring.orderservice.dto.request.CreateOrderRequest;
import spring.orderservice.dto.response.OrderResponse;
import spring.orderservice.dto.response.OrderSummaryResponse;
import spring.orderservice.dto.response.PageResponse;


@Service
public interface OrderService {

    OrderResponse createOrder(CreateOrderRequest request, String customerId);
    @Transactional(readOnly = true)
    OrderResponse getOrderById(String orderId);
    PageResponse<OrderSummaryResponse> getOrdersForUser(String customerId, int page, int limit);
    void cancelOrder(String orderId, CancelOrderRequest request);

    @Transactional(readOnly = true)
    OrderResponse getOrderById(String orderId, String customerId);

    @Transactional(rollbackFor = Exception.class)
    void cancelOrder(String orderId, String customerId, CancelOrderRequest request);

    void handlePaymentSuccess(PaymentSucceededEvent event);
    void handlePaymentFailure(PaymentFailedEvent event);
    void processExpiredOrders();
}
