---
applyTo: ["backend/**/*.java"]
---

# Hướng dẫn cho Backend - Java Spring Boot

- **Kiến trúc Microservice**: Mỗi service phải độc lập, có cơ sở dữ liệu riêng và giao tiếp với các service khác qua API Gateway hoặc message queue (ví dụ: RabbitMQ/Kafka).

- **Cấu trúc tầng**: Luôn tuân thủ cấu trúc 3 tầng: Controller -> Service -> Repository.
  - **Controller**:
    - Chỉ chịu trách nhiệm nhận HTTP request và trả về HTTP response. Tuyệt đối không chứa business logic.
    - **Bắt buộc sử dụng DTO (Data Transfer Object)**:
      - **Request DTO**: Mọi dữ liệu từ client gửi lên (`@RequestBody`, `@RequestParam`) phải được map vào một đối tượng `RequestDTO` riêng. **Không bao giờ** sử dụng trực tiếp đối tượng Entity của JPA ở tầng này để nhận dữ liệu. Điều này giúp tránh các lỗ hổng bảo mật và làm cho API linh hoạt hơn.
      - **Response DTO**: Dữ liệu trả về cho client phải được đóng gói trong một đối tượng `ResponseDTO`. Việc này giúp che giấu cấu trúc database, chỉ hiển thị những trường cần thiết và có thể tùy chỉnh định dạng dữ liệu trả về.

  - **Service**:
    - Chứa toàn bộ business logic của ứng dụng.
    - Tầng này sẽ nhận `RequestDTO` từ Controller, xử lý logic, tương tác với Repository (sử dụng các đối tượng Entity), sau đó trả về `ResponseDTO` cho Controller.

  - **Repository**:
    - Sử dụng Spring Data JPA để tương tác với cơ sở dữ liệu MySQL.
    - Chỉ làm việc với các đối tượng Entity.

- **Validation**: Sử dụng `javax.validation` (Bean Validation) để kiểm tra dữ liệu đầu vào trên các `RequestDTO` tại tầng Controller.

- **Exception Handling**: Xây dựng Global Exception Handler (`@ControllerAdvice`) để xử lý lỗi một cách nhất quán và trả về response lỗi có cấu trúc rõ ràng.

- **Lombok**: Tích cực sử dụng Lombok để giảm code boilerplate (`@Data`, `@Getter`, `@Setter`, `@Builder`, `@NoArgsConstructor`, `@AllArgsConstructor`).