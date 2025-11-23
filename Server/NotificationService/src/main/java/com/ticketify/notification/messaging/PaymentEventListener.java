package com.ticketify.notification.messaging;

import com.ticketify.notification.config.RabbitMQConfig;
import com.ticketify.notification.dto.request.EmailNotificationRequest;
import com.ticketify.notification.dto.response.EmailNotificationResponse;
import com.ticketify.notification.service.EmailNotificationService;
import com.ticketify.notification.service.client.TicketResponse;
import com.ticketify.notification.service.client.TicketServiceClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import server.commonevents.events.evencommon.OrderCompletedEvent;
import server.commonevents.events.evencommon.OrderItemDetail;
import server.commonevents.events.evencommon.RefundCompletedEvent;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;
import java.util.Base64;

/**
 * Listener để xử lý các sự kiện liên quan đến payment/refund
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentEventListener {

    private final EmailNotificationService emailNotificationService;
    private final TicketServiceClient ticketServiceClient;

    /**
     * Lắng nghe sự kiện OrderCompletedEvent (từ OrderService sau khi thanh toán thành công)
     * Gửi email vé điện tử cho khách hàng với QR code từ DATABASE
     * 
     * FLOW:
     * 1. Nhận OrderCompletedEvent từ OrderService
     * 2. Đợi 60 giây (1 phút) để tickets và QR codes được tạo xong
     * 3. Lấy danh sách tickets từ TicketService
     * 4. Lấy QR code image (base64 data URI) từ DATABASE cho từng ticket
     * 5. Tạo HTML email với QR codes từ database
     * 6. Gửi email cho khách hàng
     */
    @RabbitListener(queues = RabbitMQConfig.ORDER_COMPLETED_QUEUE)
    public void handleOrderCompleted(OrderCompletedEvent event) {
        log.info("✅ Received OrderCompletedEvent for order: {}, customer: {}, email: {}",
                event.getOrderNumber(), event.getCustomerName(), event.getCustomerEmail());
        log.debug("OrderCompletedEvent details: orderId={}, eventId={}, items={}", 
                event.getOrderId(), event.getEventId(), event.getItems() != null ? event.getItems().size() : 0);
        
        // Validate email before processing
        String customerEmail = event.getCustomerEmail();
        if (customerEmail == null || customerEmail.trim().isEmpty()) {
            log.error("Order {} has no customer email. Cannot send ticket email.", event.getOrderNumber());
            // Don't throw exception to avoid infinite retry - just log and return
            return;
        }
        
        // Validate email format
        String emailRegex = "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$";
        if (!customerEmail.trim().matches(emailRegex)) {
            log.error("Order {} has invalid email format: {}. Cannot send ticket email.", 
                    event.getOrderNumber(), customerEmail);
            return;
        }
        
        try {
            EmailNotificationRequest request = new EmailNotificationRequest();
            request.setUserId(event.getCustomerId());
            request.setRecipientEmail(customerEmail.trim());
            request.setRecipientName(event.getCustomerName() != null ? event.getCustomerName() : "Khách hàng");
            request.setOrderId(event.getOrderId());
            request.setEventId(event.getEventId());

            // Format event date
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")
                    .withZone(ZoneId.of("Asia/Ho_Chi_Minh"));
            String eventDateTime = event.getEventDate() != null 
                    ? formatter.format(event.getEventDate()) 
                    : "Chưa xác định";

            // Tính tổng số vé và lấy thông tin loại vé
            int totalQuantity = event.getItems().stream()
                    .mapToInt(OrderItemDetail::getQuantity)
                    .sum();
            
            String ticketTypeNames = event.getItems().stream()
                    .map(item -> item.getTicketTypeName() + " (x" + item.getQuantity() + ")")
                    .collect(Collectors.joining(", "));

            // Format order date (ngày đặt hàng)
            DateTimeFormatter orderDateFormatter = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")
                    .withZone(ZoneId.of("Asia/Ho_Chi_Minh"));
            String orderDate = LocalDateTime.now().atZone(ZoneId.of("Asia/Ho_Chi_Minh"))
                    .format(orderDateFormatter);
            
            // Format total amount với định dạng tiền tệ
            String totalAmountFormatted = formatCurrency(event.getTotalAmount(), event.getCurrency() != null ? event.getCurrency() : "VND");
            
            // Chuẩn bị variables cho email template
            Map<String, Object> variables = new HashMap<>();
            variables.put("customerName", event.getCustomerName() != null ? event.getCustomerName() : "Khách hàng");
            variables.put("eventTitle", event.getEventTitle() != null ? event.getEventTitle() : "Sự kiện");
            variables.put("eventDateTime", eventDateTime);
            variables.put("eventDate", eventDateTime); // Alias cho eventDateTime
            variables.put("venue", "Địa điểm sẽ được thông báo"); // TODO: Lấy từ event nếu có
            variables.put("ticketTypeName", ticketTypeNames);
            variables.put("ticketQuantity", String.valueOf(totalQuantity));
            // qrCodeUrl này chỉ dùng cho fallback hoặc template cũ, không dùng cho tickets list
            // Tickets list sẽ dùng ticketsHtml với QR code riêng cho từng ticket
            variables.put("qrCodeUrl", "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=" + event.getOrderNumber());
            variables.put("orderNumber", event.getOrderNumber());
            variables.put("orderId", event.getOrderId()); // Thêm orderId nếu template cần
            variables.put("orderDate", orderDate);
            variables.put("totalAmount", totalAmountFormatted);
            variables.put("currency", event.getCurrency() != null ? event.getCurrency() : "VND");
            
            log.debug("Prepared template variables: {}", variables.keySet());

            // Lấy danh sách tickets từ TicketService
            // Đợi cho đến khi tickets được tạo xong - KHÔNG gửi email nếu không có tickets
            log.info("⏳ Waiting for tickets and QR codes to be created for order: {}", event.getOrderId());
            
            // Đợi 60 giây (1 phút) đầu tiên để tickets và QR codes có thời gian được tạo và commit
            // Vì việc chuyển vé và tạo mã QR sau khi thanh toán có thể mất thời gian
            try {
                Thread.sleep(60000); // 60 seconds = 1 minute
                log.info("Waited 60 seconds (1 minute) before first attempt to get tickets");
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                log.warn("Interrupted while waiting before getting tickets");
            }
            
            // Retry nhiều lần với thời gian đợi dài hơn
            // Tổng thời gian tối đa: 60s + (5 × 5s) = 85 giây
            List<TicketResponse> tickets = getTicketsWithRetry(event.getOrderId(), 5, 5000);
            
            if (tickets == null || tickets.isEmpty()) {
                log.error("❌ Cannot retrieve tickets for order: {} after all retries. Email will NOT be sent.", event.getOrderNumber());
                log.error("Order details: orderId={}, orderNumber={}, expectedQuantity={}", 
                        event.getOrderId(), event.getOrderNumber(), totalQuantity);
                // KHÔNG gửi email nếu không có tickets
                return;
            }
            
            // Kiểm tra số lượng tickets có khớp với order items không
            if (tickets.size() != totalQuantity) {
                log.warn("⚠️ Ticket count mismatch: Expected {} tickets but got {} for order: {}", 
                        totalQuantity, tickets.size(), event.getOrderNumber());
                // Vẫn tiếp tục gửi email với số tickets có được
            }
            
            log.info("✅ Found {} tickets for order: {}. Preparing single email with all tickets.", 
                    tickets.size(), event.getOrderNumber());
            
            // Tạo map từ ticketTypeId sang ticketTypeName từ order items
            Map<String, String> ticketTypeMap = new HashMap<>();
            for (OrderItemDetail item : event.getItems()) {
                // Tìm ticketTypeId tương ứng với ticketTypeName
                // Note: OrderItemDetail có ticketTypeName nhưng không có ticketTypeId
                // Chúng ta sẽ dùng ticketTypeName từ order items
            }
            
            // Tạo danh sách tickets với QR codes từ TicketService DATABASE
            // Mỗi ticket phải có QR code riêng được lấy từ database (TicketQrCodeEntity)
            List<Map<String, Object>> ticketList = new ArrayList<>();
            int ticketIndex = 0;
            for (TicketResponse ticket : tickets) {
                Map<String, Object> ticketInfo = new HashMap<>();
                String ticketId = ticket.getId();
                ticketInfo.put("ticketId", ticketId);
                ticketInfo.put("ticketNumber", ticketId.substring(0, 8).toUpperCase());
                
                // Lấy QR code image từ TicketService DATABASE cho TỪNG ticket riêng biệt
                // API: GET /api/tickets/{ticketId}/qr-code?withImage=true
                // Response: TicketInfoResponse { qrImageBase64: "data:image/png;base64,..." }
                log.info("🔍 Getting QR code image from DATABASE for ticket {} ({}/{})", ticketId, ticketIndex + 1, tickets.size());
                String qrCodeImageBase64 = ticketServiceClient.getTicketQrCodeImage(ticketId);
                
                String finalQrCodeUrl;
                
                if (qrCodeImageBase64 != null && !qrCodeImageBase64.isEmpty() && qrCodeImageBase64.startsWith("data:image/")) {
                    // Sử dụng QR code image từ database (base64 data URI)
                    // Format: data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...
                    int qrLength = qrCodeImageBase64.length();
                    
                    // Validate: QR code PNG 320x320 thường có base64 string dài từ 5000-15000+ ký tự
                    // Nếu quá ngắn (< 2000), có thể có vấn đề
                    if (qrLength < 2000) {
                        log.warn("⚠️ QR code image from DATABASE seems too short for ticket: {} (length: {}). Expected 5000-15000+ chars for 320x320 PNG. May be corrupted or incomplete.", 
                                ticketId, qrLength);
                    } else if (qrLength > 50000) {
                        log.warn("⚠️ QR code image from DATABASE seems too long for ticket: {} (length: {}). May be corrupted.", 
                                ticketId, qrLength);
                    }
                    
                    finalQrCodeUrl = qrCodeImageBase64;
                    log.info("✅ Using QR code image from DATABASE for ticket: {} (base64 data URI, length: {}, prefix: {})", 
                            ticketId, qrLength,
                            qrCodeImageBase64.length() > 50 ? qrCodeImageBase64.substring(0, 50) + "..." : qrCodeImageBase64);
                } else {
                    // Fallback: Nếu không lấy được QR code từ database, dùng external service
                    log.warn("⚠️ Could not get QR code from DATABASE for ticket: {} (value: {}), using fallback external service", 
                            ticketId, qrCodeImageBase64 != null ? 
                                (qrCodeImageBase64.length() > 100 ? qrCodeImageBase64.substring(0, 100) + "..." : qrCodeImageBase64) : "null");
                    finalQrCodeUrl = "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=" + 
                            java.net.URLEncoder.encode(ticketId, java.nio.charset.StandardCharsets.UTF_8);
                }
                
                ticketInfo.put("qrCodeUrl", finalQrCodeUrl);
                
                // Log để verify - quan trọng để debug
                log.info("📝 Ticket {} - qrCodeUrl stored: {} chars, type: {}, preview: {}", 
                        ticketId, 
                        finalQrCodeUrl != null ? finalQrCodeUrl.length() : 0,
                        finalQrCodeUrl != null && finalQrCodeUrl.startsWith("data:image/") ? "DATABASE" : "EXTERNAL",
                        finalQrCodeUrl != null && finalQrCodeUrl.length() > 50 
                            ? finalQrCodeUrl.substring(0, 50) + "..." 
                            : finalQrCodeUrl);
                
                // Tìm ticketTypeName từ order items dựa trên ticketTypeId
                // Vì không có mapping trực tiếp, chúng ta sẽ dùng ticketTypeName từ order items
                // theo thứ tự (giả sử tickets được tạo theo thứ tự items)
                String ticketTypeName = null;
                int currentIndex = 0;
                for (OrderItemDetail item : event.getItems()) {
                    if (ticketIndex >= currentIndex && ticketIndex < currentIndex + item.getQuantity()) {
                        ticketTypeName = item.getTicketTypeName();
                        break;
                    }
                    currentIndex += item.getQuantity();
                }
                
                if (ticketTypeName != null) {
                    ticketInfo.put("ticketTypeName", ticketTypeName);
                }
                
                log.info("📝 Added ticket {} to list: ID={}, QR source={}, QR length={}, Type={}", 
                        ticketIndex + 1, ticketId,
                        finalQrCodeUrl != null && finalQrCodeUrl.startsWith("data:image/") ? "DATABASE" : "EXTERNAL",
                        finalQrCodeUrl != null ? finalQrCodeUrl.length() : 0,
                        ticketTypeName);
                ticketList.add(ticketInfo);
                ticketIndex++;
            }
            
            // Thêm thông tin tickets vào variables
            variables.put("tickets", ticketList);
            variables.put("ticketCount", String.valueOf(tickets.size()));
            
            // Convert data URI thành embedded images (CID) cho email
            // Nhiều email client không hỗ trợ data URI, cần dùng embedded images
            Map<String, byte[]> embeddedImages = new HashMap<>();
            for (int i = 0; i < ticketList.size(); i++) {
                Map<String, Object> ticket = ticketList.get(i);
                String qrCodeUrl = (String) ticket.get("qrCodeUrl");
                if (qrCodeUrl != null && qrCodeUrl.startsWith("data:image/")) {
                    try {
                        // Extract base64 từ data URI
                        String base64Data = qrCodeUrl.substring(qrCodeUrl.indexOf(",") + 1);
                        byte[] imageBytes = Base64.getDecoder().decode(base64Data);
                        
                        // Tạo CID cho QR code
                        String cid = "qr-code-" + (i + 1);
                        embeddedImages.put(cid, imageBytes);
                        
                        // Thay thế data URI bằng CID trong ticket info
                        ticket.put("qrCodeUrl", "cid:" + cid);
                        ticket.put("qrCodeCid", cid);
                        
                        log.debug("Converted QR code {} to embedded image with CID: {} (size: {} bytes)", 
                                i + 1, cid, imageBytes.length);
                    } catch (Exception e) {
                        log.error("Failed to convert QR code data URI to bytes for ticket {}: {}", 
                                ticket.get("ticketId"), e.getMessage(), e);
                        // Giữ nguyên data URI nếu convert thất bại
                    }
                }
            }
            
            // Tạo HTML cho danh sách tickets từ ticketList (đã có CID thay vì data URI)
            String ticketsHtml = generateTicketsHtmlFromList(ticketList);
            variables.put("ticketsHtml", ticketsHtml);
            
            log.info("✅ Added {} tickets to email variables. HTML length: {} characters. Embedded {} QR code images.", 
                    tickets.size(), ticketsHtml != null ? ticketsHtml.length() : 0, embeddedImages.size());
            
            // Log sample HTML để debug
            if (ticketsHtml != null && ticketsHtml.length() > 0) {
                // Tìm thẻ img đầu tiên để kiểm tra
                int imgIndex = ticketsHtml.indexOf("<img");
                if (imgIndex >= 0) {
                    int imgEndIndex = Math.min(imgIndex + 200, ticketsHtml.length());
                    String imgTag = ticketsHtml.substring(imgIndex, imgEndIndex);
                    log.info("📸 Sample img tag from ticketsHtml: {}", imgTag);
                }
            }
            
            request.setVariables(variables);
            request.setEmbeddedImages(embeddedImages);
            
            log.info("Attempting to send payment success email to: {} for order: {} with {} tickets", 
                    customerEmail, event.getOrderNumber(), tickets != null ? tickets.size() : 0);
            
            EmailNotificationResponse response = emailNotificationService.sendPaymentSuccessEmail(request);
            
            log.info("Payment success email sent successfully. Notification ID: {}, Recipient: {}, Tickets: {}", 
                    response.getNotificationId(), customerEmail, tickets != null ? tickets.size() : 0);

        } catch (Exception e) {
            log.error("Lỗi khi xử lý OrderCompletedEvent cho order {}: {}",
                    event.getOrderNumber(), e.getMessage(), e);
            // Log full stack trace for debugging
            log.error("Stack trace:", e);
            // Don't throw exception to avoid infinite retry in RabbitMQ
            // The error is logged and can be handled by monitoring/alerting
        }
    }

    /**
     * Lắng nghe sự kiện RefundCompletedEvent (từ PaymentService sau khi nhận webhook từ SePay)
     * Gửi email xác nhận hoàn tiền thành công cho khách hàng
     * 
     * NOTE: Refund email không cần QR code vì vé đã bị hủy
     */
    @RabbitListener(queues = RabbitMQConfig.REFUND_COMPLETED_QUEUE)
    public void handleRefundCompleted(RefundCompletedEvent event) {
        log.info("Received RefundCompletedEvent for order: {}, ticket: {}, email: {}",
                event.getOrderId(), event.getTicketId(), event.getCustomerEmail());
        try {
            EmailNotificationRequest request = new EmailNotificationRequest();
            request.setRecipientEmail(event.getCustomerEmail());
            request.setOrderId(event.getOrderId());

            // Chuẩn bị variables cho email template
            Map<String, Object> variables = new HashMap<>();
            variables.put("orderId", event.getOrderId());
            variables.put("ticketId", event.getTicketId());
            variables.put("customerName", event.getCustomerName() != null ? event.getCustomerName() : "Khách hàng");
            variables.put("refundAmount", event.getRefundAmount());
            variables.put("currency", event.getCurrency());
            variables.put("refundTransactionId", event.getRefundTransactionId());
            variables.put("completedAt", event.getCompletedAt().toString());
            variables.put("eventTitle", event.getEventTitle() != null ? event.getEventTitle() : "");
            variables.put("ticketTypeName", event.getTicketTypeName() != null ? event.getTicketTypeName() : "");
            variables.put("reason", event.getReason() != null ? event.getReason() : "Theo yêu cầu");

            request.setVariables(variables);

            emailNotificationService.sendRefundSuccessEmail(request);

            log.info("Refund success email sent to: {}", event.getCustomerEmail());

        } catch (Exception e) {
            log.error("Lỗi khi xử lý RefundCompletedEvent cho order {}, ticket {}: {}",
                    event.getOrderId(), event.getTicketId(), e.getMessage(), e);
            // TODO: Implement retry logic hoặc dead letter queue
            throw new RuntimeException("Failed to process RefundCompletedEvent", e);
        }
    }
    
    /**
     * Format số tiền với định dạng tiền tệ
     */
    private String formatCurrency(BigDecimal amount, String currency) {
        if (amount == null) {
            return "0";
        }
        
        try {
            // Format số với dấu phẩy phân cách hàng nghìn
            NumberFormat numberFormat = NumberFormat.getNumberInstance(new Locale("vi", "VN"));
            String formatted = numberFormat.format(amount);
            
            // Thêm đơn vị tiền tệ
            if ("VND".equalsIgnoreCase(currency)) {
                return formatted + " VND";
            } else {
                return formatted + " " + currency;
            }
        } catch (Exception e) {
            // Fallback: chỉ format số đơn giản
            return amount.toString() + " " + currency;
        }
    }
    
    /**
     * Lấy danh sách tickets với retry mechanism
     * Vì tickets và QR codes có thể chưa được tạo xong ngay sau khi OrderCompletedEvent được publish
     * Đợi cho đến khi lấy được tickets hoặc hết số lần retry
     * 
     * NOTE: Đã có delay 60 giây (1 phút) trước khi gọi method này
     */
    private List<TicketResponse> getTicketsWithRetry(String orderId, int maxRetries, long delayMs) {
        for (int i = 0; i < maxRetries; i++) {
            try {
                if (i > 0) {
                    // Đợi trước khi retry
                    log.info("⏳ Waiting {}ms before retry attempt {}/{} for order: {}", delayMs, i + 1, maxRetries, orderId);
                    Thread.sleep(delayMs);
                    log.info("🔄 Retrying to get tickets for order: {} (attempt {}/{})", orderId, i + 1, maxRetries);
                } else {
                    log.info("🔍 First attempt to get tickets for order: {} (after 60s initial delay)", orderId);
                }
                
                List<TicketResponse> tickets = ticketServiceClient.getTicketsByOrder(orderId);
                log.info("📦 TicketService returned {} tickets for order: {}", 
                        tickets != null ? tickets.size() : 0, orderId);
                
                if (tickets != null && !tickets.isEmpty()) {
                    log.info("✅ Successfully retrieved {} tickets for order: {}", tickets.size(), orderId);
                    // Log ticket IDs để debug
                    if (log.isDebugEnabled()) {
                        String ticketIds = tickets.stream()
                                .map(TicketResponse::getId)
                                .collect(Collectors.joining(", "));
                        log.debug("Ticket IDs: {}", ticketIds);
                    }
                    return tickets;
                } else {
                    log.warn("⚠️ No tickets found for order: {} (attempt {}/{})", orderId, i + 1, maxRetries);
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                log.error("❌ Interrupted while waiting to retry getting tickets for order: {}", orderId);
                break;
            } catch (Exception e) {
                log.error("❌ Error getting tickets for order {} (attempt {}/{}): {}", 
                        orderId, i + 1, maxRetries, e.getMessage(), e);
                // Log stack trace để debug
                if (log.isDebugEnabled()) {
                    log.debug("Stack trace:", e);
                }
            }
        }
        
        log.error("❌ Could not retrieve tickets for order: {} after {} attempts (total wait time: ~{}s)", 
                orderId, maxRetries, 60 + (maxRetries * delayMs) / 1000);
        return null;
    }
    
    /**
     * Tạo HTML cho danh sách tickets để hiển thị trong email
     * 
     * NOTE: Method này không được sử dụng nữa vì QR code trong TicketResponse.qrCodeUrl
     * là base64 JSON payload, không phải image. Thay vào đó, sử dụng generateTicketsHtmlFromList
     * với QR code image được lấy từ TicketService API (getTicketQrCodeImage)
     * 
     * @deprecated Use generateTicketsHtmlFromList with QR codes from database instead
     */
    @Deprecated
    private String generateTicketsHtml(List<TicketResponse> tickets) {
        if (tickets == null || tickets.isEmpty()) {
            return "";
        }
        
        List<Map<String, Object>> ticketList = tickets.stream()
                .map(ticket -> {
                    Map<String, Object> ticketInfo = new HashMap<>();
                    ticketInfo.put("ticketId", ticket.getId());
                    ticketInfo.put("ticketNumber", ticket.getId().substring(0, 8).toUpperCase());
                    String qrCodeUrl = ticket.getQrCodeUrl() != null && !ticket.getQrCodeUrl().isEmpty()
                            ? ticket.getQrCodeUrl()
                            : "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=" + ticket.getId();
                    ticketInfo.put("qrCodeUrl", qrCodeUrl);
                    return ticketInfo;
                })
                .collect(Collectors.toList());
        
        return generateTicketsHtmlFromList(ticketList);
    }
    
    /**
     * Tạo HTML cho danh sách tickets từ List<Map>
     * QR code images được lấy từ database (TicketQrCodeEntity) thông qua TicketService API
     * Format: data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...
     */
    private String generateTicketsHtmlFromList(List<Map<String, Object>> ticketList) {
        if (ticketList == null || ticketList.isEmpty()) {
            return "";
        }
        
        StringBuilder html = new StringBuilder();
        html.append("<div style=\"margin: 20px 0;\">");
        
        for (int i = 0; i < ticketList.size(); i++) {
            Map<String, Object> ticket = ticketList.get(i);
            String ticketId = (String) ticket.get("ticketId");
            String ticketNumber = (String) ticket.getOrDefault("ticketNumber", 
                    ticketId != null && ticketId.length() >= 8 ? ticketId.substring(0, 8).toUpperCase() : "N/A");
            String qrCodeUrl = (String) ticket.get("qrCodeUrl");
            
            // Validate QR code URL - hỗ trợ CID (cid:xxx), data URI, hoặc HTTP URL
            if (qrCodeUrl == null || qrCodeUrl.isEmpty()) {
                log.warn("⚠️ QR code URL is null or empty for ticket: {}, using fallback", ticketId);
                qrCodeUrl = "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=" + ticketId;
            } else if (!qrCodeUrl.startsWith("cid:") && !qrCodeUrl.startsWith("data:image/") && !qrCodeUrl.startsWith("http")) {
                // Nếu không phải CID, data URI hoặc HTTP URL, có thể là base64 JSON payload
                log.warn("⚠️ QR code URL for ticket {} doesn't start with 'cid:', 'data:image/' or 'http', might be JSON payload. Length: {}", 
                        ticketId, qrCodeUrl.length());
                // Fallback về HTTP URL với ticket ID
                qrCodeUrl = "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=" + ticketId;
            }
            
            String ticketTypeName = (String) ticket.getOrDefault("ticketTypeName", "");
            
            String qrSource = "UNKNOWN";
            if (qrCodeUrl.startsWith("cid:")) {
                qrSource = "EMBEDDED";
            } else if (qrCodeUrl.startsWith("data:image/")) {
                qrSource = "DATABASE";
            } else if (qrCodeUrl.startsWith("http")) {
                qrSource = "EXTERNAL";
            }
            
            log.debug("Generating HTML for ticket {}: ID={}, QR source={}, QR URL={}", 
                    i + 1, ticketId, qrSource,
                    qrCodeUrl.length() > 50 ? qrCodeUrl.substring(0, 50) + "..." : qrCodeUrl);
            
            html.append("<div style=\"border: 2px solid #11998e; border-radius: 8px; padding: 20px; margin: 15px 0; background-color: #f8fff8;\">");
            html.append("<h3 style=\"margin: 0 0 15px 0; color: #11998e; font-size: 18px;\">Vé #").append(i + 1);
            if (!ticketTypeName.isEmpty()) {
                html.append(" - ").append(ticketTypeName);
            }
            html.append("</h3>");
            html.append("<div style=\"text-align: center; margin: 20px 0;\">");
            
            // Log để debug - data URI từ database sẽ rất dài (hàng nghìn ký tự)
            if (qrCodeUrl != null && qrCodeUrl.startsWith("data:image/")) {
                log.debug("✅ Using QR code from DATABASE for ticket {} (base64 data URI, length: {})", ticketId, qrCodeUrl.length());
            } else if (qrCodeUrl != null && qrCodeUrl.startsWith("http")) {
                log.debug("⚠️ Using fallback external QR code for ticket {}", ticketId);
            } else {
                log.warn("⚠️ QR code URL is null or invalid for ticket: {}", ticketId);
            }
            
            // Data URI không cần escape HTML vì nó đã nằm trong dấu ngoặc kép của attribute
            // Chỉ cần escape dấu ngoặc kép nếu có (nhưng data URI không có)
            // Tuy nhiên, để an toàn, chỉ escape dấu ngoặc kép và backslash
            String safeQrCodeUrl = qrCodeUrl != null ? qrCodeUrl.replace("\"", "&quot;") : "";
            
            if (safeQrCodeUrl.isEmpty()) {
                log.error("❌ QR code URL is empty for ticket: {}. Image will not display.", ticketId);
                html.append("<p style=\"color: red;\">QR code không khả dụng</p>");
            } else {
                html.append("<img src=\"").append(safeQrCodeUrl).append("\" alt=\"QR Code Vé ").append(i + 1)
                    .append("\" style=\"width: 200px; height: 200px; display: block; margin: 0 auto; border: 2px solid #11998e; border-radius: 8px; padding: 10px; background-color: #ffffff;\" />");
            }
            html.append("<p style=\"margin: 10px 0 0 0; color: #666; font-size: 13px; font-weight: bold;\">Mã vé: ").append(ticketNumber).append("</p>");
            html.append("</div>");
            html.append("</div>");
        }
        
        html.append("</div>");
        return html.toString();
    }
}
