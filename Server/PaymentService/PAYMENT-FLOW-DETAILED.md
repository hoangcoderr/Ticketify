# 📘 LUỒNG THANH TOÁN CHI TIẾT - TICKETIFY

## 🎯 Tổng Quan

Tài liệu này giải thích **từng bước** trong luồng thanh toán của Ticketify, kèm theo **code thực tế** và **cách config**.

---

## 🔄 Luồng Hoàn Chỉnh (End-to-End Flow)

```
┌──────────────────────────────────────────────────────────────────────┐
│                    TICKETIFY PAYMENT FLOW                             │
└──────────────────────────────────────────────────────────────────────┘

[User] → [Frontend] → [API Gateway] → [OrderService]
                                            │
                                            ↓ (1) Tạo Order
                                      ┌─────────────┐
                                      │ OrderEntity │
                                      │ status=     │
                                      │ PENDING     │
                                      └─────────────┘
                                            │
                                            ↓ (2) Publish Event
                                      OrderCreatedEvent
                                            │
                                            ↓ RabbitMQ
                         ┌──────────────────┴────────────────────┐
                         ↓                                       ↓
                   [PaymentService]                    [NotificationService]
                         │                                       │
                         ↓ (3) Create Payment                    ↓ Gửi email
                   ┌─────────────┐                        "Order đã tạo"
                   │PaymentEntity│
                   │status=      │
                   │PENDING      │
                   └─────────────┘
                         │
                         ↓ (4) Return Payment Info
                   SePayCreateResponse
                   {
                     transactionId: "TXN-ABC123",
                     qrCodeUrl: "https://...",
                     bankAccount: "0854975357"
                   }
                         │
                         ↓ (5) User chuyển khoản
                   💰 Transfer Money
                   Bank: MB Bank
                   Account: 0854975357
                   Content: TEST12345678
                         │
                         ↓ (6) SePay detects
                   SePay monitors account 24/7
                         │
                         ↓ (7) Send IPN Webhook
                   POST /api/payments/sepay/webhook
                   Header: Authorization: Apikey [REDACTED]
                   Body: {transaction details}
                         │
                         ↓ (8) Validate & Process
                   SePayWebhookController
                         │
                         ├─ Validate API Key ✓
                         ├─ Find Payment by referenceCode ✓
                         ├─ Validate Amount ✓
                         └─ Update status = COMPLETED ✓
                         │
                         ↓ (9) Publish Event
                   PaymentSucceededEvent
                         │
                         ↓ RabbitMQ
         ┌───────────────┴────────────────┬──────────────────┐
         ↓                                ↓                  ↓
   [OrderService]              [NotificationService]  [TicketService]
         │                                │                  │
         ↓ (10) Update Order              ↓ Gửi email       ↓ Tạo vé
   status = CONFIRMED            "Thanh toán thành công"    │
         │                                                   │
         ↓ (11) Publish Event                               │
   OrderCompletedEvent ─────────────────────────────────────┤
         │                                                   │
         ↓                                                   ↓
   [PaymentService]                                   [User nhận vé]
   Tích lũy doanh thu                                  QR Code + PDF
   EventRevenue += amount
```

---

## 📝 CHI TIẾT TỪNG BƯỚC

### **BƯỚC 1️⃣: User Tạo Order (OrderService)**

#### 🔹 Frontend Request
```javascript
// Frontend: src/services/orderService.js
POST http://localhost:8000/api/orders
Headers: {
  "Authorization": "Bearer {JWT_TOKEN}"
}
Body: {
  "eventSessionId": "EVT-SESSION-123",
  "tickets": [
    {
      "ticketTypeId": "VIP-001",
      "quantity": 2
    }
  ]
}
```

#### 🔹 OrderService Code
```java
// File: Server/OrderService/src/main/java/spring/orderservice/service/impl/OrderServiceImpl.java

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderServiceImpl implements OrderService {

    private static final String ORDER_EXCHANGE = "order_exchange";
    private static final String ORDER_CREATED_ROUTING_KEY = "order.created";
    
    private final OrderRepository orderRepository;
    private final RabbitTemplate rabbitTemplate;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public OrderResponse createOrder(CreateOrderRequest request, String customerId) {
        
        // 1. Tạo Order Entity
        OrderEntity order = OrderEntity.builder()
                .orderId(generateOrderId())          // "ORD-20240115123456"
                .customerId(customerId)
                .eventSessionId(request.getEventSessionId())
                .totalAmount(calculateTotal(request.getTickets()))
                .status(OrderStatus.PENDING)         // ⚠️ QUAN TRỌNG: Status = PENDING
                .expiresAt(LocalDateTime.now().plusMinutes(15)) // Hết hạn sau 15 phút
                .build();
        
        orderRepository.save(order);
        
        log.info("✅ Order created: {}, status={}, amount={}", 
                 order.getOrderId(), order.getStatus(), order.getTotalAmount());
        
        // 2. Tạo OrderCreatedEvent
        OrderCreatedEvent event = OrderCreatedEvent.builder()
                .orderId(order.getOrderId())
                .orderNumber(order.getOrderNumber())
                .customerId(order.getCustomerId())
                .customerEmail(order.getCustomerEmail())
                .totalAmount(order.getTotalAmount())
                .currency("VND")
                .build();
        
        // 3. Publish event qua RabbitMQ
        rabbitTemplate.convertAndSend(
            ORDER_EXCHANGE,              // Exchange: "order_exchange"
            ORDER_CREATED_ROUTING_KEY,   // Routing Key: "order.created"
            event
        );
        
        log.info("📤 Published OrderCreatedEvent for order: {}", order.getOrderId());
        
        // 4. Trả về response
        return orderMapper.toResponse(order);
    }
}
```

#### 🔧 Config RabbitMQ (OrderService)
```java
// File: Server/OrderService/src/main/java/spring/orderservice/config/RabbitMQConfig.java

@Configuration
public class RabbitMQConfig {

    public static final String ORDER_EXCHANGE_NAME = "order_exchange";
    
    @Bean
    public TopicExchange orderExchange() {
        return new TopicExchange(ORDER_EXCHANGE_NAME, true, false);
        // true = durable (tồn tại khi RabbitMQ restart)
        // false = không tự xóa
    }
    
    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }
}
```

---

### **BƯỚC 2️⃣: PaymentService Nhận Event (RabbitMQ Listener)**

#### 🔹 Config RabbitMQ (PaymentService)
```java
// File: Server/PaymentService/src/main/java/server/paymentservice/config/RabbitMQConfig.java

@Configuration
public class RabbitMQConfig {

    // 1. Tên Exchange (PHẢI KHỚP với OrderService)
    public static final String ORDER_EXCHANGE_NAME = "order_exchange";
    
    // 2. Tên Queue (riêng của PaymentService)
    public static final String ORDER_CREATED_QUEUE = "q.payment.order_created";
    
    // 3. Routing Key (PHẢI KHỚP với OrderService)
    public static final String ORDER_CREATED_ROUTING_KEY = "order.created";
    
    // 4. Khai báo Exchange
    @Bean
    public TopicExchange orderExchange() {
        return new TopicExchange(ORDER_EXCHANGE_NAME, true, false);
    }
    
    // 5. Khai báo Queue
    @Bean
    public Queue orderCreatedQueue() {
        return new Queue(ORDER_CREATED_QUEUE, true);
        // true = durable (message không mất khi RabbitMQ restart)
    }
    
    // 6. Binding (Liên kết Queue với Exchange)
    @Bean
    public Binding orderCreatedBinding(Queue orderCreatedQueue, TopicExchange orderExchange) {
        return BindingBuilder
                .bind(orderCreatedQueue)           // Queue: "q.payment.order_created"
                .to(orderExchange)                  // Exchange: "order_exchange"
                .with(ORDER_CREATED_ROUTING_KEY);   // Routing Key: "order.created"
    }
}
```

**📌 Giải thích:**
- **Exchange**: Bưu điện trung tâm (nhận message)
- **Queue**: Hộp thư của PaymentService
- **Routing Key**: Địa chỉ (order.created)
- **Binding**: Quy tắc chuyển message từ Exchange → Queue

#### 🔹 Listener Code
```java
// File: Server/PaymentService/src/main/java/server/paymentservice/messaging/OrderEventListener.java

@Component
@RequiredArgsConstructor
@Slf4j
public class OrderEventListener {

    private final PaymentService paymentService;

    @RabbitListener(queues = RabbitMQConfig.ORDER_CREATED_QUEUE)
    public void handleOrderCreated(OrderCreatedEvent event) {
        log.info("📩 Received OrderCreatedEvent for order: {}", event.getOrderId());
        
        try {
            // 1. Tạo PaymentCreateRequest
            PaymentCreateRequest paymentRequest = new PaymentCreateRequest();
            paymentRequest.setOrderId(event.getOrderId());
            paymentRequest.setAmount(event.getTotalAmount());
            paymentRequest.setCurrency(event.getCurrency());
            paymentRequest.setCustomerUserId(event.getCustomerId());
            paymentRequest.setCustomerEmail(event.getCustomerEmail());
            
            // 2. Gọi PaymentService để tạo payment
            paymentService.create(paymentRequest);
            
            log.info("✅ Payment creation initiated for order: {}", event.getOrderId());
            
        } catch (Exception e) {
            log.error("❌ Error processing OrderCreatedEvent for {}: {}", 
                     event.getOrderId(), e.getMessage());
            throw new RuntimeException("Failed to process OrderCreatedEvent", e);
        }
    }
}
```

---

### **BƯỚC 3️⃣: Tạo Payment Record (PaymentService)**

#### 🔹 PaymentService Code
```java
// File: Server/PaymentService/src/main/java/server/paymentservice/service/impl/PaymentServiceImpl.java

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final SePayClient sePayClient;

    @Override
    @Transactional
    public PaymentResponse create(PaymentCreateRequest request) {
        
        log.info("💳 Creating payment for order: {}, amount: {} {}", 
                 request.getOrderId(), request.getAmount(), request.getCurrency());
        
        // 1. Tạo Payment Entity
        PaymentEntity payment = PaymentEntity.builder()
                .paymentId(generatePaymentId())           // "PAY-20240115123456"
                .orderId(request.getOrderId())            // "ORD-ABC123"
                .orderNumber(generateOrderNumber())        // "TEST12345678"
                .amount(request.getAmount())              // 500000 VND
                .currency(request.getCurrency())          // "VND"
                .customerUserId(request.getCustomerUserId())
                .customerEmail(request.getCustomerEmail())
                .status(PaymentStatus.PENDING)            // ⚠️ Status = PENDING
                .method("BANK_TRANSFER")                  // Chuyển khoản ngân hàng
                .build();
        
        paymentRepository.save(payment);
        
        log.info("✅ Payment record created: {}, status={}", 
                 payment.getPaymentId(), payment.getStatus());
        
        // 2. Gọi SePay để tạo payment info (KHÔNG GỌI API EXTERNAL!)
        SePayCreateRequest sePayRequest = SePayCreateRequest.builder()
                .amount(payment.getAmount())
                .referenceCode(payment.getOrderNumber())  // "TEST12345678"
                .description("Thanh toan don hang " + request.getOrderId())
                .returnUrl("http://ticketify.com/payment/success")
                .cancelUrl("http://ticketify.com/payment/cancel")
                .build();
        
        SePayCreateResponse sePayResponse = sePayClient.createPayment(sePayRequest);
        
        log.info("✅ SePay payment info created:");
        log.info("   - Transaction ID: {}", sePayResponse.getTransactionId());
        log.info("   - QR Code URL: {}", sePayResponse.getQrCodeUrl());
        
        // 3. Trả về response cho frontend
        return PaymentResponse.builder()
                .paymentId(payment.getPaymentId())
                .orderId(payment.getOrderId())
                .transactionId(sePayResponse.getTransactionId())
                .qrCodeUrl(sePayResponse.getQrCodeUrl())
                .bankAccountNumber("0854975357")
                .bankName("MB Bank")
                .bankAccountHolder("NGUYEN VAN A")
                .amount(payment.getAmount())
                .transferContent(payment.getOrderNumber())  // ⚠️ QUAN TRỌNG!
                .build();
    }
}
```

---

### **BƯỚC 4️⃣: SePayClient Tạo QR Code (LOCAL - KHÔNG GỌI API)**

#### 🔹 SePayClientImpl Code
```java
// File: Server/PaymentService/src/main/java/server/paymentservice/service/impl/SePayClientImpl.java

@Component
@Slf4j
public class SePayClientImpl implements SePayClient {

    @Value("${payment.bank.account-number}")
    private String bankAccountNumber;  // 0854975357
    
    @Value("${payment.bank.name}")
    private String bankName;           // MB Bank
    
    @Value("${payment.bank.account-holder}")
    private String bankAccountHolder;  // NGUYEN VAN A

    @Override
    public SePayCreateResponse createPayment(SePayCreateRequest request) {
        try {
            String transactionId = generateTransactionId();  // "TXN-ABC123456789"
            String content = request.getReferenceCode();     // "TEST12345678"
            
            log.info("💳 Creating payment info for reference: {}", request.getReferenceCode());
            log.info("   - Transaction ID: {}", transactionId);
            log.info("   - Amount: {} VND", request.getAmount());
            log.info("   - Transfer Content: {}", content);

            // Tạo QR Code URL (VietQR)
            String qrCodeUrl = generateVietQRUrl(request.getAmount().intValue(), content);
            
            // Tạo response
            SePayCreateResponse response = new SePayCreateResponse();
            response.setTransactionId(transactionId);
            response.setReferenceCode(request.getReferenceCode());
            response.setQrCodeUrl(qrCodeUrl);
            response.setPaymentUrl("/payment/form?ref=" + request.getReferenceCode());
            
            log.info("✅ Payment info created successfully");
            log.info("   - QR Code: {}", qrCodeUrl);

            return response;

        } catch (Exception e) {
            log.error("❌ Error creating payment info: {}", e.getMessage(), e);
            throw new RuntimeException("Cannot create payment information", e);
        }
    }
    
    /**
     * Generate VietQR URL
     * Format: https://img.vietqr.io/image/{BANK_BIN}-{ACCOUNT}-{TEMPLATE}.png?amount={AMOUNT}&addInfo={CONTENT}
     */
    private String generateVietQRUrl(int amount, String transferContent) {
        String bankBin = "970422";  // MB Bank BIN code
        String template = "compact";
        
        return String.format(
                "https://img.vietqr.io/image/%s-%s-%s.png?amount=%d&addInfo=%s&accountName=%s",
                bankBin,                                    // 970422
                bankAccountNumber,                          // 0854975357
                template,                                   // compact
                amount,                                     // 500000
                transferContent,                            // TEST12345678
                bankAccountHolder.replace(" ", "%20")       // NGUYEN%20VAN%20A
        );
    }
    
    private String generateTransactionId() {
        return "TXN-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
    }
}
```

**📌 Kết quả QR Code URL:**
```
https://img.vietqr.io/image/970422-0854975357-compact.png?amount=500000&addInfo=TEST12345678&accountName=NGUYEN%20VAN%20A
```

---

### **BƯỚC 5️⃣: User Chuyển Khoản (App Ngân Hàng)**

```
User mở App Ngân Hàng (MBBank, VietcomBank...)
  ↓
Quét QR Code
  ↓
App tự động điền:
  - Số TK: 0854975357
  - Số tiền: 500,000 VND
  - Nội dung: TEST12345678  ← ⚠️ QUAN TRỌNG!
  ↓
User bấm "Xác nhận"
  ↓
💰 TIỀN VÀO TÀI KHOẢN 0854975357
```

---

### **BƯỚC 6️⃣: SePay Phát Hiện Giao Dịch & Gửi Webhook**

#### 🔹 SePay gửi HTTP Request
```http
POST https://your-domain.com/api/payments/sepay/webhook
Authorization: Apikey [REDACTED]
Content-Type: application/json

{
  "id": 237133,
  "gateway": "MB",
  "transaction_date": "2024-01-15 12:34:56",
  "account_number": "0854975357",
  "sub_account": "",
  "amount_in": 500000,
  "amount_out": 0,
  "accumulated": 5000000,
  "code": "TEST12345678",
  "transaction_content": "TEST12345678 Thanh toan don hang",
  "reference_number": "FT24015123456",
  "body": "NGUYEN VAN B chuyen tien"
}
```

---

### **BƯỚC 7️⃣: PaymentService Nhận & Xử Lý Webhook**

#### 🔹 Controller nhận webhook
```java
// File: Server/PaymentService/src/main/java/server/paymentservice/controller/SePayWebhookController.java

@RestController
@RequestMapping("/api/payments/sepay")
@RequiredArgsConstructor
@Slf4j
public class SePayWebhookController {

    private static final String HEADER_AUTHORIZATION = "Authorization";
    private static final String APIKEY_PREFIX = "Apikey ";

    private final SePayWebhookService sePayWebhookService;
    private final SePayProperties sePayProperties;

    @PostMapping("/webhook")
    public ResponseEntity<BaseResponse<WebhookAck>> handleWebhook(
            @RequestBody String rawBody,
            HttpServletRequest httpServletRequest) {

        log.info("📩 Received SePay webhook");

        // 1. Validate API Key
        validateApiKey(httpServletRequest);
        
        // 2. Parse JSON payload
        SePayWebhookRequest request = parsePayload(rawBody);
        
        // 3. Xử lý webhook
        SePayWebhookResult result = sePayWebhookService.handleWebhook(request, rawBody);
        
        // 4. Trả về response cho SePay
        HttpStatus status = (result == SePayWebhookResult.PROCESSED || 
                            result == SePayWebhookResult.DUPLICATE)
                ? HttpStatus.CREATED
                : HttpStatus.OK;
                
        return ResponseEntity.status(status).body(successResponse(result));
    }
    
    private void validateApiKey(HttpServletRequest request) {
        String configuredKey = sePayProperties.getWebhook().getApiKey();  // "[REDACTED]"
        
        if (!StringUtils.hasText(configuredKey)) {
            throw new IllegalArgumentException("SePay webhook API key not configured");
        }

        String header = request.getHeader(HEADER_AUTHORIZATION);  // "Apikey [REDACTED]"
        
        if (!StringUtils.hasText(header) || !header.startsWith(APIKEY_PREFIX)) {
            throw new IllegalArgumentException("Missing Authorization Apikey header");
        }

        String incomingKey = header.substring(APIKEY_PREFIX.length());  // "[REDACTED]"
        
        if (!configuredKey.equals(incomingKey)) {
            throw new IllegalArgumentException("Invalid SePay API key");
        }
        
        log.info("✅ API Key validated successfully");
    }
}
```

---

### **BƯỚC 8️⃣: SePayWebhookService Xử Lý Logic**

```java
// File: Server/PaymentService/src/main/java/server/paymentservice/service/impl/SePayWebhookServiceImpl.java

@Service
@RequiredArgsConstructor
@Slf4j
public class SePayWebhookServiceImpl implements SePayWebhookService {

    private final PaymentRepository paymentRepository;
    private final RabbitTemplate rabbitTemplate;

    private static final String PAYMENT_SUCCEEDED_ROUTING_KEY = "payment.succeeded";
    private static final String PAYMENT_FAILED_ROUTING_KEY = "payment.failed";

    @Override
    @Transactional
    public SePayWebhookResult handleWebhook(SePayWebhookRequest request, String rawPayload) {
        log.info("🔍 Processing SePay webhook:");
        log.info("   - ID: {}", request.getId());
        log.info("   - Reference Code: {}", request.getReferenceCode());
        log.info("   - Amount: {}", request.getTransferAmount());
        log.info("   - Transfer Type: {}", request.getTransferType());

        // 1. Tìm Payment Entity theo referenceCode
        Optional<PaymentEntity> paymentOpt = resolvePayment(request, request.getTransferAmount());
        
        if (paymentOpt.isEmpty()) {
            log.warn("⚠️ Payment not found for referenceCode: {}", request.getReferenceCode());
            return SePayWebhookResult.NOT_FOUND;
        }

        PaymentEntity payment = paymentOpt.get();
        
        log.info("✅ Payment found: {}, current status: {}", 
                 payment.getPaymentId(), payment.getStatus());

        // 2. Kiểm tra duplicate (đã xử lý rồi)
        if (payment.getStatus() == PaymentStatus.COMPLETED || 
            payment.getStatus() == PaymentStatus.FAILED) {
            log.warn("⚠️ Payment already processed: {}, status: {}", 
                     payment.getPaymentId(), payment.getStatus());
            return SePayWebhookResult.DUPLICATE;
        }

        // 3. Kiểm tra loại giao dịch (IN = tiền vào, OUT = tiền ra)
        boolean isIncomingTransfer = isIncomingTransfer(request.getTransferType());

        if (isIncomingTransfer) {
            // 4. Kiểm tra số tiền khớp
            if (request.getTransferAmount() != null && payment.getAmount() != null &&
                request.getTransferAmount().compareTo(payment.getAmount()) == 0) {
                
                // ✅ SỐ TIỀN KHỚP → SUCCESS
                payment.setStatus(PaymentStatus.COMPLETED);
                payment.setSePayTransactionId(request.getId().toString());
                payment.setCompletedAt(LocalDateTime.now());
                
                paymentRepository.save(payment);
                
                log.info("✅ Payment COMPLETED: {}, amount: {} VND", 
                         payment.getPaymentId(), payment.getAmount());

                // 5. Publish PaymentSucceededEvent
                publishEventAfterCommit(PAYMENT_SUCCEEDED_ROUTING_KEY, 
                    PaymentSucceededEvent.builder()
                        .orderId(payment.getOrderId())
                        .paymentId(payment.getPaymentId())
                        .amount(payment.getAmount())
                        .currency(payment.getCurrency())
                        .build()
                );
                
                return SePayWebhookResult.PROCESSED;
                
            } else {
                // ❌ SỐ TIỀN KHÔNG KHỚP → FAILED
                log.error("❌ Amount mismatch: expected={}, actual={}", 
                         payment.getAmount(), request.getTransferAmount());
                
                payment.setStatus(PaymentStatus.FAILED);
                paymentRepository.save(payment);
                
                publishEventAfterCommit(PAYMENT_FAILED_ROUTING_KEY, 
                    PaymentFailedEvent.builder()
                        .orderId(payment.getOrderId())
                        .paymentId(payment.getPaymentId())
                        .reason("Amount mismatch")
                        .build()
                );
                
                return SePayWebhookResult.PROCESSED;
            }
        }

        return SePayWebhookResult.IGNORED;
    }
    
    /**
     * Publish event SAU KHI transaction commit
     * Đảm bảo event chỉ gửi khi DB đã update thành công
     */
    private void publishEventAfterCommit(String routingKey, Object event) {
        TransactionSynchronizationManager.registerSynchronization(
            new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    rabbitTemplate.convertAndSend(
                        "payment_exchange",  // Exchange
                        routingKey,          // "payment.succeeded" or "payment.failed"
                        event
                    );
                    log.info("📤 Published event: {} for order: {}", 
                            routingKey, ((PaymentSucceededEvent)event).getOrderId());
                }
            }
        );
    }
    
    private Optional<PaymentEntity> resolvePayment(SePayWebhookRequest request, BigDecimal amount) {
        // Tìm theo referenceCode (orderNumber)
        if (StringUtils.hasText(request.getReferenceCode())) {
            return paymentRepository.findByOrderNumber(request.getReferenceCode());
        }
        
        // Tìm theo content
        if (StringUtils.hasText(request.getContent())) {
            return findByOrderNumberInContent(request.getContent(), amount);
        }
        
        return Optional.empty();
    }
}
```

---

### **BƯỚC 9️⃣: OrderService Nhận PaymentSucceededEvent**

#### 🔹 Config RabbitMQ (OrderService)
```java
// File: Server/OrderService/src/main/java/spring/orderservice/config/RabbitMQConfig.java

@Configuration
public class RabbitMQConfig {

    public static final String PAYMENT_EXCHANGE_NAME = "payment_exchange";
    public static final String PAYMENT_SUCCEEDED_QUEUE = "q.order.payment_succeeded";
    public static final String PAYMENT_SUCCEEDED_ROUTING_KEY = "payment.succeeded";
    
    @Bean
    public TopicExchange paymentExchange() {
        return new TopicExchange(PAYMENT_EXCHANGE_NAME, true, false);
    }
    
    @Bean
    public Queue paymentSucceededQueue() {
        return new Queue(PAYMENT_SUCCEEDED_QUEUE, true);
    }
    
    @Bean
    public Binding paymentSucceededBinding(Queue paymentSucceededQueue, 
                                          TopicExchange paymentExchange) {
        return BindingBuilder
                .bind(paymentSucceededQueue)
                .to(paymentExchange)
                .with(PAYMENT_SUCCEEDED_ROUTING_KEY);
    }
}
```

#### 🔹 Listener Code
```java
// File: Server/OrderService/src/main/java/spring/orderservice/messaging/consumer/PaymentEventListener.java

@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentEventListener {

    private final OrderService orderService;

    @RabbitListener(queues = RabbitMQConfig.PAYMENT_SUCCEEDED_QUEUE)
    public void handlePaymentSucceeded(PaymentSucceededEvent event) {
        log.info("📩 Received PaymentSucceededEvent for order: {}", event.getOrderId());
        
        try {
            orderService.handlePaymentSuccess(event);
        } catch (Exception e) {
            log.error("❌ Error processing PaymentSucceededEvent: {}", e.getMessage());
            throw new RuntimeException("Failed to process PaymentSucceededEvent", e);
        }
    }
}
```

#### 🔹 Update Order Status
```java
// File: Server/OrderService/src/main/java/spring/orderservice/service/impl/OrderServiceImpl.java

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final RabbitTemplate rabbitTemplate;

    @Override
    @Transactional
    public void handlePaymentSuccess(PaymentSucceededEvent event) {
        log.info("💰 Processing payment success for order: {}", event.getOrderId());
        
        // 1. Tìm Order
        OrderEntity order = orderRepository.findById(event.getOrderId())
                .orElseThrow(() -> new NotFoundException("Order not found: " + event.getOrderId()));
        
        // 2. Cập nhật status
        order.setStatus(OrderStatus.CONFIRMED);  // ⚠️ PENDING → CONFIRMED
        order.setPaidAt(LocalDateTime.now());
        
        orderRepository.save(order);
        
        log.info("✅ Order CONFIRMED: {}, status={}", order.getOrderId(), order.getStatus());
        
        // 3. Publish OrderCompletedEvent
        OrderCompletedEvent completedEvent = OrderCompletedEvent.builder()
                .orderId(order.getOrderId())
                .eventId(order.getEventId())
                .customerId(order.getCustomerId())
                .totalAmount(order.getTotalAmount())
                .currency(order.getCurrency())
                .build();
        
        rabbitTemplate.convertAndSend(
            "order_exchange",
            "order.completed",
            completedEvent
        );
        
        log.info("📤 Published OrderCompletedEvent for order: {}", order.getOrderId());
    }
}
```

---

### **BƯỚC 🔟: TicketService Nhận Event & Tạo Vé**

```java
// File: Server/TicketService/src/main/java/server/ticketservice/messaging/OrderEventListener.java

@Component
@RequiredArgsConstructor
@Slf4j
public class OrderEventListener {

    private final TicketService ticketService;

    @RabbitListener(queues = "q.ticket.order_completed")
    public void handleOrderCompleted(OrderCompletedEvent event) {
        log.info("📩 Received OrderCompletedEvent for order: {}", event.getOrderId());
        
        try {
            // Tạo vé cho order
            ticketService.issueTicketsForOrder(event.getOrderId());
            
            log.info("✅ Tickets issued for order: {}", event.getOrderId());
            
        } catch (Exception e) {
            log.error("❌ Error issuing tickets: {}", e.getMessage());
            throw new RuntimeException("Failed to issue tickets", e);
        }
    }
}
```

---

## ⚙️ CÁCH CONFIG

### 1️⃣ **RabbitMQ Connection**

```properties
# File: application.properties (ALL SERVICES)

spring.rabbitmq.host=${SPRING_RABBITMQ_HOST:localhost}
spring.rabbitmq.port=5672
spring.rabbitmq.username=guest
spring.rabbitmq.password=guest
```

### 2️⃣ **Environment Variables**

```bash
# File: .env (Root)

# RabbitMQ
SPRING_RABBITMQ_HOST=rabbitmq

# SePay
SEPAY_WEBHOOK_KEY=[REDACTED]
BANK_ACCOUNT_NUMBER=0854975357
BANK_NAME=MB Bank
BANK_ACCOUNT_HOLDER=NGUYEN VAN A
```

### 3️⃣ **Docker Compose**

```yaml
# File: docker-compose.yml

services:
  rabbitmq:
    image: rabbitmq:3.12-management
    container_name: rabbitmq
    ports:
      - "5672:5672"   # AMQP port
      - "15672:15672" # Management UI
    environment:
      - RABBITMQ_DEFAULT_USER=guest
      - RABBITMQ_DEFAULT_PASS=guest

  payment-service:
    environment:
      - SPRING_RABBITMQ_HOST=rabbitmq
      - SEPAY_WEBHOOK_KEY=${SEPAY_WEBHOOK_KEY}
      - BANK_ACCOUNT_NUMBER=${BANK_ACCOUNT_NUMBER}
```

---

## 🧪 TEST FLOW

### Test Local:

```bash
# 1. Start services
docker-compose up -d

# 2. Check RabbitMQ
# Browser: http://localhost:15672
# Login: guest/guest

# 3. Create order
POST http://localhost:8000/api/orders

# 4. Check logs
docker logs payment-service-app -f
docker logs order-service-app -f

# 5. Simulate webhook
curl -X POST http://localhost:8083/api/payments/sepay/webhook \
  -H "Authorization: Apikey [REDACTED]" \
  -H "Content-Type: application/json" \
  -d '{...webhook payload...}'
```

---

## 📊 MONITORING

### RabbitMQ Management UI
```
http://localhost:15672

Queues:
- q.payment.order_created
- q.order.payment_succeeded
- q.ticket.order_completed

Exchanges:
- order_exchange
- payment_exchange
- ticket_exchange
```

---

**🎉 DONE! Bây giờ bạn đã hiểu đầy đủ luồng thanh toán!**
