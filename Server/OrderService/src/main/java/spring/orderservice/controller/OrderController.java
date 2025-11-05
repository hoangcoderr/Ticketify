package spring.orderservice.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import spring.orderservice.dto.request.CancelOrderRequest;
import spring.orderservice.dto.request.CreateOrderRequest;
import spring.orderservice.dto.response.OrderResponse;
import spring.orderservice.security.UserPrincipal;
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
            @AuthenticationPrincipal UserPrincipal currentUser
    ) {
        String customerId = currentUser.getId();
        request.setCustomerEmail(currentUser.getEmail());
        request.setCustomerName(currentUser.getName());
        log.info("Creating order for user: {}", customerId);
        OrderResponse order = orderService.createOrder(request, customerId);
        return new ResponseEntity<>(order, HttpStatus.CREATED);
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<OrderResponse> getOrderDetails(
            @PathVariable String orderId
    ) {
        OrderResponse order = orderService.getOrderById(orderId);
        return ResponseEntity.ok(order);
    }

    @PostMapping("/{orderId}/cancel")
    public ResponseEntity<Void> cancelOrder(
            @PathVariable String orderId,
            @RequestBody CancelOrderRequest request
    ) {
        orderService.cancelOrder(orderId, request);
        return ResponseEntity.ok().build();
    }
}