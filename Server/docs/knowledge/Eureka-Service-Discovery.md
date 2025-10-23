# 02. Eureka Service Discovery (Phát hiện Dịch vụ)

## 1. Eureka là gì?

Eureka là một **Service Discovery** (Phát hiện Dịch vụ). Trong kiến trúc microservice, nó đóng vai trò như một **cuốn danh bạ điện thoại** tự động.

Nó giải quyết một vấn đề quan trọng: Các service (như `OrderService`, `TicketService`...) thường chạy trên các cổng (port) khác nhau và địa chỉ IP có thể thay đổi. Làm thế nào để chúng tìm thấy nhau?

Trong dự án của chúng ta, câu hỏi cụ thể là:
> "Làm thế nào `API Gateway` (chạy ở cổng 8000) biết được `UserService` đang ở cổng 8080 và `EventService` đang ở cổng 8081?"

Câu trả lời là: **Gateway không biết, và nó không cần biết.** Nó chỉ cần biết tên, và Eureka sẽ làm phần còn lại.

## 2. Các thuật ngữ chính

* **Eureka Server (Máy chủ):** Chính là "cuốn danh bạ". Đây là một service riêng biệt (ví dụ: `eureka-server`) mà tất cả các service khác sẽ "gọi điện" đến. (Trong dự án của chúng ta, nó thường chạy ở cổng `8761`).
* **Eureka Client (Máy khách):** Là các microservice của chúng ta (`OrderService`, `EventService`...).
* **Registration (Đăng ký):** Khi `EventService` khởi động, nó sẽ "gọi" cho Eureka Server và nói: "Chào, tôi là `event-service` và tôi đang chạy ở địa chỉ `[IP]:8081`."
* **Discovery (Phát hiện):** Khi `API Gateway` muốn nói chuyện với `event-service`, nó sẽ "gọi" cho Eureka Server và hỏi: "Cho tôi xin địa chỉ của `event-service`."

## 3. Luồng hoạt động trong dự án

Đây là cách `API Gateway` tìm thấy `EventService`:

1.  **Khởi động:**
    * `Eureka Server` khởi động (ví dụ: `http://localhost:8761`).
    * `EventService` khởi động. Nó đọc file config, thấy `EVENT_SERVER_PORT=8081`. Nó tự động đăng ký với Eureka Server: "Tôi là `event-service`, tôi ở `[IP]:8081`."
    * `API Gateway` khởi động (cổng `8000`). Nó cũng đăng ký với Eureka: "Tôi là `api-gateway`..."

2.  **Một Request đi vào:**
    * Frontend gửi request đến: `http://localhost:8000/api/events/123`

3.  **Gateway xử lý:**
    * Gateway nhận request. Nó xem file `application.properties` của nó và thấy một quy tắc (rule) khớp:
        ```properties
        spring.cloud.gateway.routes[1].id=event-service
        spring.cloud.gateway.routes[1].predicates[0]=Path=/api/events/**
        spring.cloud.gateway.routes[1].uri=lb://event-service
        ```
    * Gateway thấy `uri: lb://event-service`. Tiền tố **`lb://`** (Load Balancer) là một chỉ lệnh đặc biệt, nó bảo Gateway: "Đừng gửi request đi ngay. Hãy **HỎI EUREKA**."

4.  **Phát hiện & Điều hướng:**
    * Gateway hỏi Eureka Server: "Cho tôi địa chỉ của service tên là `event-service`."
    * Eureka Server tra "danh bạ" và trả lời: "OK, `event-service` đang ở `http://[IP]:8081`."
    * Gateway giờ mới biết địa chỉ thật. Nó chuyển tiếp (forward) request của người dùng đến `http://[IP]:8081/api/events/123`.

### Sơ đồ luồng

```mermaid
graph TD
    A[Client Frontend] --> B[API Gateway (Cổng 8000)];
    B -- 1. Yêu cầu: /api/events/123 --> B;
    B -- 2. Hỏi Eureka: "Địa chỉ 'event-service' ở đâu?" --> C[Eureka Server (Danh bạ 8761)];
    C -- 3. Trả lời: "event-service ở [IP]:8081" --> B;
    B -- 4. Chuyển tiếp request đến --> D[EventService (Cổng 8081)];
    D --> B;
    B --> A;

4. Lợi ích chính
Tách rời (Decoupling): API Gateway không cần hard-code bất kỳ cổng (port) nào. Bạn có thể thay đổi cổng của EventService thành 9000 mà không cần cấu hình lại Gateway.

Linh hoạt (Resilience): Nếu EventService bị sập và khởi động lại trên một cổng ngẫu nhiên, nó sẽ tự đăng ký lại với Eureka, và Gateway sẽ tự động tìm thấy nó.

Mở rộng (Scalability): Nếu bạn chạy 5 bản sao (instance) của TicketService trên 5 cổng khác nhau (8082, 9001, 9002...), tất cả chúng đều đăng ký với Eureka dưới cùng tên ticket-service. Khi Gateway hỏi, Eureka sẽ trả về cả 5 địa chỉ. Gateway sẽ tự động phân phối tải (load balance) các request đến cả 5 service đó.