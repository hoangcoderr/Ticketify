package spring.orderservice.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import spring.orderservice.config.RequestContext;
import spring.orderservice.dto.request.CancelOrderRequest;
import spring.orderservice.dto.request.CreateOrderRequest;
import spring.orderservice.dto.response.OrderResponse;
import spring.orderservice.service.OrderService;

@RestController
@RequestMapping("/api/orders")
@Slf4j
public class OrderController {

    private final OrderService orderService;
    @Autowired
    private OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<OrderResponse> createOrder(
            @Valid @RequestBody CreateOrderRequest request,
            @RequestHeader("X-User-Id") String customerId,
            @RequestHeader("X-User-Email") String customerEmail,
            @RequestHeader("X-User-Name") String customerName
    ) {
        try {
            // Lưu vào RequestContext để WebClient sử dụng khi gọi services khác
            RequestContext.setUserId(customerId);
            RequestContext.setUserEmail(customerEmail);
            RequestContext.setUserName(customerName);
            
            request.setCustomerEmail(customerEmail);
            request.setCustomerName(customerName);
            log.info("Creating order for user: {}", customerId);
            OrderResponse order = orderService.createOrder(request, customerId);
            return new ResponseEntity<>(order, HttpStatus.CREATED);
        } finally {
            RequestContext.clear();
        }
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<OrderResponse> getOrderDetails(
            @PathVariable String orderId,
            @RequestHeader("X-User-Id") String customerId
    ) {
        try {
            RequestContext.setUserId(customerId);
            OrderResponse order = orderService.getOrderById(orderId, customerId);
            return ResponseEntity.ok(order);
        } finally {
            RequestContext.clear();
        }
    }

    @PostMapping("/{orderId}/cancel")
    public ResponseEntity<Void> cancelOrder(
            @PathVariable String orderId,
            @RequestBody CancelOrderRequest request,
            @RequestHeader("X-User-Id") String customerId
    ) {
        try {
            RequestContext.setUserId(customerId);
            orderService.cancelOrder(orderId, request, customerId);
            return ResponseEntity.ok().build();
        } finally {
            RequestContext.clear();
        }
    }
}