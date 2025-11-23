package spring.orderservice.service.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;



// Clients và DTOs
import server.commonevents.events.evencommon.*;
import spring.orderservice.dto.response.OrderSummaryResponse;
import spring.orderservice.dto.response.PageResponse;
import spring.orderservice.service.client.EventSessionClient; // <-- (MỚI)
import spring.orderservice.service.client.TicketServiceClient;
import spring.orderservice.dto.client.*;

// DTOs nội bộ
import spring.orderservice.dto.request.CancelOrderRequest;
import spring.orderservice.dto.request.CreateOrderRequest;
import spring.orderservice.dto.request.OrderItemRequest;
import spring.orderservice.dto.response.OrderResponse;

// Entities, Enums, Exceptions
import spring.orderservice.entity.OrderEntity;
import spring.orderservice.entity.OrderItemEntity;
import spring.orderservice.enums.OrderStatus;
import spring.orderservice.enums.PaymentMethod;
import spring.orderservice.exception.*;

// Components khác
import spring.orderservice.config.RequestContext;
import spring.orderservice.mapper.OrderMapper;
import spring.orderservice.repository.OrderItemRepository;
import spring.orderservice.repository.OrderRepository;
import spring.orderservice.service.OrderService;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderServiceImpl implements OrderService {

    private static final String ORDER_EXCHANGE = "order_exchange";
    private static final String ORDER_CREATED_ROUTING_KEY = "order.created";
    private static final String ORDER_COMPLETED_ROUTING_KEY = "order.completed";
    private static final String ORDER_CANCELLED_ROUTING_KEY = "order.cancelled";
    private static final String ORDER_FAILED_ROUTING_KEY = "order.failed"; // (failed, expired)

    private static final int RESERVATION_HOLD_MINUTES = 15;
    private static final ZoneId VIETNAM_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final OrderMapper orderMapper;
    private final RabbitTemplate rabbitTemplate;
    private final TicketServiceClient ticketServiceClient;
    private final EventSessionClient eventSessionClient;
    private final org.springframework.retry.support.RetryTemplate reservationCancelRetryTemplate;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public OrderResponse createOrder(CreateOrderRequest request, String customerId) {
        Map<String, TicketTypeDetailResponse> ticketDetailsMap = fetchTicketPrices(request.getItems());
        log.debug("Đã lấy giá/tên cho {} loại vé", ticketDetailsMap.size());
        EventSessionResponse eventSessionInfo = eventSessionClient.getEventSessionDetails(request.getSessionId());
        log.debug("Đã lấy thông tin session: {} (Event: {})",
                eventSessionInfo.getSessionName(), eventSessionInfo.getEventName());
        BigDecimal subtotal = BigDecimal.ZERO;
        for (OrderItemRequest itemReq : request.getItems()) {
            TicketTypeDetailResponse details = ticketDetailsMap.get(itemReq.getTicketTypeId());
            BigDecimal itemPrice = details.getPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity()));
            subtotal = subtotal.add(itemPrice);
        }
        BigDecimal discountAmount = BigDecimal.ZERO;
        BigDecimal totalAmount = subtotal.subtract(discountAmount);
        ReservationGroupCreateRequest reservationRequest = buildReservationRequest(request, customerId);
        ReservationGroupResponse reservationResponse;
        try {
            reservationResponse = ticketServiceClient.createReservation(reservationRequest);
            log.info("Tạo giữ chỗ thành công: {}", reservationResponse.getId());
        } catch (InventoryNotAvailableException | InvalidRequestException e) {
            log.warn("Không thể giữ chỗ (lỗi nghiệp vụ): {}", e.getMessage());
            throw e;
        } catch (Exception e) {
            log.error("Lỗi khi tạo giữ chỗ (lỗi tích hợp): {}", e.getMessage());
            throw new IntegrationException("TicketService", "Không thể tạo giữ chỗ: " + e.getMessage());
        }
        String reservationGroupId = reservationResponse.getId();
        try {
            OrderEntity savedOrder = saveOrderInTransaction(
                    request, customerId,
                    ticketDetailsMap,
                    eventSessionInfo,
                    reservationResponse,
                    subtotal, discountAmount, totalAmount
            );
            log.info("Tạo Order {} thành công, liên kết với Reservation {}", savedOrder.getId(), reservationGroupId);
            List<OrderItemEntity> items = orderItemRepository.findByOrderId(savedOrder.getId());
            OrderResponse response = orderMapper.toOrderResponse(savedOrder);
            response.setItems(orderMapper.toOrderItemResponseList(items));
            return response;
        } catch (Exception e) {
            log.error("LỖI NGHIÊM TRỌNG: Lưu Order thất bại (DB Error?). Bắt đầu hủy giữ chỗ (Compensating).", e);
            cancelReservationSaga(reservationGroupId);
            throw new RuntimeException("Lỗi khi lưu đơn hàng, đã cố gắng hủy giữ chỗ.", e);
        }
    }

    @Override
    public OrderResponse getOrderById(String orderId) {
        return orderRepository.findById(orderId).map(orderMapper::toOrderResponse).orElseThrow(() -> new OrderNotFoundException(orderId));
    }

    @Override
    public PageResponse<OrderSummaryResponse> getOrdersForUser(String customerId, int page, int limit) {
        Pageable pageable = PageRequest.of(page, limit);
        Page<OrderEntity> orderPage = orderRepository.findByCustomerUserId(customerId, pageable);
        List<OrderSummaryResponse> orders = orderPage.stream().map(orderMapper::toOrderSummaryResponse).collect(Collectors.toList());
        PageResponse<OrderSummaryResponse> response = new PageResponse<>();
        response.setData(orders);
        response.setPage(orderPage.getNumber());
        response.setLimit(orderPage.getSize());
        response.setTotalItems(orderPage.getTotalElements());
        response.setTotalPages(orderPage.getTotalPages());
        return response;
    }

    @Transactional(rollbackFor = Exception.class)
    @Override
    public void cancelOrder(String orderId, CancelOrderRequest request, String customerId) {
        OrderEntity order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));
        if (!order.getCustomerUserId().equals(customerId)) {
            throw new OrderAccessDeniedException("Bạn không có quyền hủy đơn hàng này.");
        }
        failOrCancelOrderInternal(
                order,
                OrderStatus.CANCELLED,
                request.getReason() != null ? request.getReason() : "User requested cancellation"
        );
    }
    public OrderEntity saveOrderInTransaction(
            CreateOrderRequest request, String customerId,
            Map<String, TicketTypeDetailResponse> ticketDetailsMap,
            EventSessionResponse eventSessionInfo,
            ReservationGroupResponse reservationResponse,
            BigDecimal subtotal, BigDecimal discountAmount, BigDecimal totalAmount
    ) {
        OrderEntity order = new OrderEntity();
        order.setCustomerUserId(customerId);
        order.setCustomerEmail(request.getCustomerEmail());
        order.setCustomerName(request.getCustomerName());
        order.setCustomerPhone(request.getCustomerPhone());
        order.setEventId(request.getEventId());
        order.setSessionId(request.getSessionId());
        order.setEventTitle(eventSessionInfo.getEventName());
        order.setEventDate(eventSessionInfo.getStartDatetime());
        order.setSubtotal(subtotal);
        order.setDiscountAmount(discountAmount);
        order.setTotalAmount(totalAmount);
        String currency = ticketDetailsMap.values().iterator().next().getCurrency();
        order.setCurrency(currency != null ? currency : "VND");
        order.setStatus(OrderStatus.PENDING);
        order.setExpiresAt(reservationResponse.getExpiresAt());
        order.setReservationGroupId(reservationResponse.getId());
        OrderEntity savedOrder = orderRepository.save(order);
        String orderId = savedOrder.getId();

        List<OrderItemEntity> orderItems = request.getItems().stream().map(itemReq -> {
            TicketTypeDetailResponse validatedItem = ticketDetailsMap.get(itemReq.getTicketTypeId());
            OrderItemEntity orderItem = new OrderItemEntity();
            orderItem.setOrderId(orderId);
            orderItem.setTicketTypeId(itemReq.getTicketTypeId());
            orderItem.setTicketTypeName(validatedItem.getTicketName());
            orderItem.setQuantity(itemReq.getQuantity());
            orderItem.setUnitPrice(validatedItem.getPrice());
            orderItem.setTotalPrice(validatedItem.getPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity())));
            return orderItem;
        }).collect(Collectors.toList());
        orderItemRepository.saveAll(orderItems);
        OrderCreatedEvent event = OrderCreatedEvent.builder()
                .orderId(orderId)
                .orderNumber(savedOrder.getOrderNumber())
                .customerId(customerId)
                .customerEmail(request.getCustomerEmail())
                .totalAmount(totalAmount)
                .currency(order.getCurrency())
                .expiresAt(reservationResponse.getExpiresAt().atZone(VIETNAM_ZONE).toInstant())
                .build();

        // hết test thì bỏ cmt
//        publishEventAfterCommit(ORDER_CREATED_ROUTING_KEY, event);

        return savedOrder;
    }

    @Transactional(readOnly = true)
    @Override
    public OrderResponse getOrderById(String orderId, String customerId) {
        OrderEntity orderEntity = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));
        if (!orderEntity.getCustomerUserId().equals(customerId)) {
            throw new OrderAccessDeniedException("Bạn không có quyền xem đơn hàng này.");
        }
        List<OrderItemEntity> itemEntities = orderItemRepository.findByOrderId(orderId);
        OrderResponse orderResponse = orderMapper.toOrderResponse(orderEntity);
        orderResponse.setItems(orderMapper.toOrderItemResponseList(itemEntities));
        return orderResponse;
    }

    @Transactional(rollbackFor = Exception.class)
    public void handlePaymentSuccess(PaymentSucceededEvent event) {
        OrderEntity order = orderRepository.findById(event.getOrderId())
                .orElseThrow(() -> new OrderNotFoundException(event.getOrderId()));
        if (order.getStatus() == OrderStatus.COMPLETED) {
            return;
        }
        if (order.getStatus() != OrderStatus.PENDING) {
            throw new InvalidOrderStatusException("Không thể hoàn thành đơn hàng ở trạng thái " + order.getStatus());
        }
        
        // Set RequestContext với thông tin từ order để WebClient có headers khi gọi TicketService
        String validatedCustomerEmail = null;
        try {
            RequestContext.setUserId(order.getCustomerUserId());
            RequestContext.setUserEmail(order.getCustomerEmail());
            RequestContext.setUserName(order.getCustomerName());
            
            // Validate và sanitize email
            String customerEmail = order.getCustomerEmail();
            if (customerEmail == null || customerEmail.trim().isEmpty()) {
                // Nếu không có email, dùng email mặc định
                customerEmail = order.getCustomerUserId() + "@ticketify.local";
                log.warn("Order {} has no customer email, using default: {}", order.getId(), customerEmail);
            } else {
                customerEmail = customerEmail.trim();
                // Validate email format với regex đơn giản
                String emailRegex = "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$";
                if (!customerEmail.matches(emailRegex)) {
                    // Email không hợp lệ, dùng email mặc định
                    log.warn("Order {} has invalid email format '{}', using default", order.getId(), customerEmail);
                    customerEmail = order.getCustomerUserId() + "@ticketify.local";
                }
            }
            
            // Lưu email đã validate để dùng cho OrderCompletedEvent
            validatedCustomerEmail = customerEmail.trim();
            
            ReservationGroupConvertRequest convertRequest = new ReservationGroupConvertRequest(
                    order.getId(),
                    order.getCustomerUserId(),
                    validatedCustomerEmail,
                    order.getCustomerName() != null ? order.getCustomerName() : "Customer",
                    order.getCustomerPhone()
            );
            try {
                ticketServiceClient.convertReservation(order.getReservationGroupId(), convertRequest);
            } catch (Exception e) {
                throw new IntegrationException("TicketService", "Không thể cấp vé: " + e.getMessage());
            }
        } finally {
            // Clear RequestContext sau khi xong
            RequestContext.clear();
        }
        order.setStatus(OrderStatus.COMPLETED);
        order.setPaidAt(event.getPaidAt().atZone(VIETNAM_ZONE).toLocalDateTime());
        
        // Map payment method từ event, với fallback
        try {
            String paymentMethodStr = event.getPaymentMethod() != null 
                ? event.getPaymentMethod().toUpperCase().trim() 
                : "QR_CODE";
            log.debug("Mapping payment method from event: '{}'", paymentMethodStr);
            
            // Map "SEPAY" hoặc "QR_CODE" sang enum
            PaymentMethod mappedMethod;
            if ("SEPAY".equals(paymentMethodStr) || "QR_CODE".equals(paymentMethodStr) || "QR".equals(paymentMethodStr)) {
                mappedMethod = PaymentMethod.QR_CODE;
            } else if ("BANK_TRANSFER".equals(paymentMethodStr) || "BANK".equals(paymentMethodStr)) {
                mappedMethod = PaymentMethod.BANK_TRANSFER;
            } else {
                mappedMethod = PaymentMethod.valueOf(paymentMethodStr);
            }
            
            log.debug("Mapped payment method: {} -> {}", paymentMethodStr, mappedMethod);
            order.setPaymentMethod(mappedMethod);
        } catch (IllegalArgumentException e) {
            log.warn("Unknown payment method '{}', defaulting to QR_CODE. Error: {}", event.getPaymentMethod(), e.getMessage());
            order.setPaymentMethod(PaymentMethod.QR_CODE);
        }
        
        orderRepository.save(order);
        List<OrderItemEntity> items = orderItemRepository.findByOrderId(order.getId());
        List<OrderItemDetail> itemDetails = items.stream()
                .map(item -> new OrderItemDetail(
                        item.getTicketTypeName(),
                        item.getQuantity(),
                        item.getUnitPrice())
                )
                .collect(Collectors.toList());

        // Sử dụng email đã validate cho OrderCompletedEvent để đảm bảo email hợp lệ khi gửi
        OrderCompletedEvent completedEvent = OrderCompletedEvent.builder()
                .orderId(order.getId())
                .eventId(order.getEventId())
                .orderNumber(order.getOrderNumber())
                .customerId(order.getCustomerUserId())
                .customerName(order.getCustomerName())
                .customerEmail(validatedCustomerEmail != null ? validatedCustomerEmail : order.getCustomerEmail())
                .customerPhone(order.getCustomerPhone())
                .eventTitle(order.getEventTitle())
                .eventDate(order.getEventDate().atZone(VIETNAM_ZONE).toInstant())
                .totalAmount(order.getTotalAmount())
                .currency(order.getCurrency())
                .items(itemDetails)
                .build();

        log.info("Preparing to publish OrderCompletedEvent for order: {}, email: {}", 
                order.getId(), validatedCustomerEmail != null ? validatedCustomerEmail : order.getCustomerEmail());
        publishEventAfterCommit(ORDER_COMPLETED_ROUTING_KEY, completedEvent);
        log.info("Hoàn thành đơn hàng: {} - OrderCompletedEvent đã được đăng ký để publish sau khi commit", order.getId());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void handlePaymentFailure(PaymentFailedEvent event) {
        log.info("Xử lý thanh toán thất bại cho order: {}", event.getOrderId());
        OrderEntity order = orderRepository.findById(event.getOrderId())
                .orElseThrow(() -> new OrderNotFoundException(event.getOrderId()));
        failOrCancelOrderInternal(order, OrderStatus.FAILED, event.getReason());
    }

    @Override
    public void processExpiredOrders() {
        log.info("OrderService.processExpiredOrders() được gọi");
        LocalDateTime now = LocalDateTime.now(); // Dùng local time thay vì UTC
        log.info("Thời gian hiện tại (Local): {}", now);
        
        List<OrderEntity> expiredOrders = orderRepository.findByStatusAndExpiresAtBefore(OrderStatus.PENDING, now);
        log.info("Tìm thấy {} đơn hàng PENDING có expiresAt < {}", expiredOrders.size(), now);
        
        if (expiredOrders.isEmpty()) {
            log.info("Không có đơn hàng nào cần xử lý hết hạn");
            return;
        }
        
        log.info("Bắt đầu xử lý {} đơn hàng hết hạn...", expiredOrders.size());
        for (OrderEntity order : expiredOrders) {
            try {
                log.info("Xử lý đơn hàng hết hạn: {} (expiresAt: {})", order.getId(), order.getExpiresAt());
                failOrCancelOrderInternal(order, OrderStatus.EXPIRED, "Order expired");
            } catch (Exception e) {
                log.error("Lỗi khi xử lý hết hạn cho đơn hàng {}: {}", order.getId(), e.getMessage(), e);
            }
        }
        log.info("Hoàn thành xử lý {} đơn hàng hết hạn", expiredOrders.size());
    }

    private Map<String, TicketTypeDetailResponse> fetchTicketPrices(List<OrderItemRequest> items) {
        return items.stream()
                .map(item -> ticketServiceClient.getTicketTypeDetails(item.getTicketTypeId()))
                .collect(Collectors.toMap(TicketTypeDetailResponse::getId, detail -> detail));
    }

    private ReservationGroupCreateRequest buildReservationRequest(CreateOrderRequest request, String customerId) {
        List<ReservationItemRequest> reservationItems =
                request.getItems().stream()
                        .map(item -> new ReservationItemRequest(
                                item.getTicketTypeId(),
                                item.getQuantity())
                        )
                        .collect(Collectors.toList());
        return new ReservationGroupCreateRequest(
                request.getEventId(),
                request.getSessionId(),
                customerId,
                reservationItems,
                RESERVATION_HOLD_MINUTES
        );
    }

    private void cancelReservationSaga(String reservationGroupId) {
        try {
            ReservationGroupCancelRequest cancelRequest = new ReservationGroupCancelRequest("OrderService DB Failure");
            ticketServiceClient.cancelReservation(reservationGroupId, cancelRequest);
            log.info("Đã hủy giữ chỗ (Compensating) thành công cho: {}", reservationGroupId);
        } catch (Exception compensateEx) {
            log.error("LỖI KHÔNG THỂ KHÔI PHỤC: Hủy giữ chỗ (Compensating) THẤT BẠI cho: {}. Lỗi: {}",
                    reservationGroupId, compensateEx.getMessage());
        }
    }

    @Transactional(rollbackFor = Exception.class)
    public void failOrCancelOrderInternal(OrderEntity order, OrderStatus newStatus, String reason) {
        if (order.getStatus() != OrderStatus.PENDING) {
            log.warn("Định {} đơn hàng {} nhưng trạng thái là {}. Bỏ qua.",
                    newStatus, order.getId(), order.getStatus());
            return;
        }
        log.info("Chuyển đơn hàng {} sang trạng thái {} với lý do: {}", order.getId(), newStatus, reason);
        
        // Cancel reservation với retry mechanism
        cancelReservationWithRetry(order.getReservationGroupId(), reason);
        
        order.setStatus(newStatus);
        orderRepository.save(order);

        // Publish event - check if transaction is active
        boolean hasActiveTransaction = TransactionSynchronizationManager.isActualTransactionActive();
        
        if (newStatus == OrderStatus.CANCELLED) {
            OrderCancelledEvent event = OrderCancelledEvent.builder()
                    .orderId(order.getId())
                    .customerEmail(order.getCustomerEmail())
                    .reason(reason)
                    .build();
            if (hasActiveTransaction) {
                publishEventAfterCommit(ORDER_CANCELLED_ROUTING_KEY, event);
            } else {
                publishEventImmediately(ORDER_CANCELLED_ROUTING_KEY, event);
            }
        } else if (newStatus == OrderStatus.FAILED || newStatus == OrderStatus.EXPIRED) {
            OrderFailedEvent event = OrderFailedEvent.builder()
                    .orderId(order.getId())
                    .customerEmail(order.getCustomerEmail())
                    .reason(reason)
                    .customerName(order.getCustomerName())
                    .orderNumber(order.getOrderNumber())
                    .eventTitle(order.getEventTitle())
                    .totalAmount(order.getTotalAmount())
                    .currency(order.getCurrency() != null ? order.getCurrency() : "VND")
                    .orderDate(order.getCreatedAt() != null 
                            ? order.getCreatedAt().atZone(VIETNAM_ZONE).toInstant() 
                            : LocalDateTime.now().atZone(VIETNAM_ZONE).toInstant())
                    .build();
            if (hasActiveTransaction) {
                publishEventAfterCommit(ORDER_FAILED_ROUTING_KEY, event);
            } else {
                publishEventImmediately(ORDER_FAILED_ROUTING_KEY, event);
            }
        }
    }

    private void publishEventAfterCommit(String routingKey, Object event) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                try {
                    log.info("Transaction commited. Publishing event [{}] to exchange [{}]: {}", 
                            routingKey, ORDER_EXCHANGE, event);
                    rabbitTemplate.convertAndSend(ORDER_EXCHANGE, routingKey, event);
                    log.info("✅ Successfully published event [{}] to exchange [{}]", routingKey, ORDER_EXCHANGE);
                } catch (Exception e) {
                    log.error("❌ LỖI NGHIÊM TRỌNG: Không thể gửi sự kiện {} sau khi commit: {}",
                            routingKey, e.getMessage(), e);
                }
            }
        });
    }

    private void publishEventImmediately(String routingKey, Object event) {
        try {
            log.info("Publishing event immediately [{}]: {}", routingKey, event);
            rabbitTemplate.convertAndSend(ORDER_EXCHANGE, routingKey, event);
        } catch (Exception e) {
            log.error("LỖI: Không thể gửi sự kiện {}: {}", routingKey, e.getMessage());
        }
    }


    private void cancelReservationWithRetry(String reservationGroupId, String reason) {
        try {
            reservationCancelRetryTemplate.execute(context -> {
                try {
                    ReservationGroupCancelRequest cancelRequest = new ReservationGroupCancelRequest(reason);
                    ticketServiceClient.cancelReservation(reservationGroupId, cancelRequest);
                    log.info("Đã hủy Reservation {} thành công (attempt {})", 
                            reservationGroupId, context.getRetryCount() + 1);
                    return null;
                } catch (Exception e) {
                    if (e.getMessage() != null && e.getMessage().contains("401")) {
                        log.warn("Không thể hủy Reservation {} do thiếu auth context. " +
                                "TicketService scheduler sẽ tự động hủy.", reservationGroupId);
                        return null;
                    }
                    
                    log.warn("Lỗi khi hủy Reservation {} (attempt {}): {}", 
                            reservationGroupId, context.getRetryCount() + 1, e.getMessage());
                    throw e;
                }
            });
        } catch (Exception finalException) {
            log.error("CẢNH BÁO: Không thể hủy Reservation {} sau 3 lần thử. " +
                    "TicketService scheduler sẽ tự động hủy khi hết hạn. Lỗi: {}", 
                    reservationGroupId, 
                    finalException.getMessage());
        }
    }
}