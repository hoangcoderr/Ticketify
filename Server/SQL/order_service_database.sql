
-- ORDER SERVICE SCHEMA (Single session, no FKs)
-- =============================================
CREATE DATABASE IF NOT EXISTS order_service;
USE order_service;

DROP TABLE IF EXISTS order_refunds;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS order_items;

-- =========================
-- ORDERS
-- =========================
CREATE TABLE orders (
                        id                  VARCHAR(255) PRIMARY KEY,
                        order_number VARCHAR(255),
    -- Customer
                        customer_user_id    VARCHAR(255),
                        customer_email      VARCHAR(255) NOT NULL,
                        customer_phone      VARCHAR(20),
                        customer_name       VARCHAR(255) NOT NULL,

    -- Event + session (đơn chỉ cho 1 phiên sự kiện)
                        event_id            VARCHAR(255) NOT NULL,
                        event_title         VARCHAR(255) NOT NULL,
                        event_date          TIMESTAMP    NOT NULL,
                        session_id          VARCHAR(255),

    -- Pricing
                        subtotal            DECIMAL(15,2) NOT NULL,
                        discount_amount     DECIMAL(15,2) NOT NULL DEFAULT 0,
                        total_amount        DECIMAL(15,2) NOT NULL,          -- subtotal - discount_amount
                        currency            VARCHAR(3)    NOT NULL DEFAULT 'VND',

                        status              ENUM('PENDING', 'COMPLETED', 'CANCELLED', 'FAILED', 'EXPIRED', 'REFUNDED')
                        NOT NULL DEFAULT 'PENDING',
--    PENDING: Mới tạo, đang chờ thanh toán (đang giữ vé).

-- COMPLETED: Đã nhận được thanh toán thành công. Đây là trạng thái thành công duy nhất. (Bạn có thể gọi TicketService để sinh vé và NotificationService để gửi mail khi vào trạng thái này).
--
-- CANCELLED: Người dùng chủ động hủy khi đơn hàng đang PENDING.
--
-- FAILED: Đã nhận được thông báo thanh toán thất bại từ PaymentService.
--
-- EXPIRED: Đơn hàng PENDING bị quá thời gian expires_at mà không được thanh toán.
--
-- REFUNDED: Một đơn hàng COMPLETED đã được hoàn tiền (nghiệp vụ sau bán hàng).

                        payment_method      ENUM('VNPAY','MOMO','ZALOPAY','BANK_TRANSFER'),

                        expires_at          TIMESTAMP,
                        paid_at             TIMESTAMP NULL,

                        reservation_group_id VARCHAR(255),  -- nhóm giữ chỗ

                        version             INT NOT NULL DEFAULT 0,

                        created_at          TIMESTAMP ,
                        updated_at          TIMESTAMP ,

                        INDEX idx_customer_user_id  (customer_user_id),
                        INDEX idx_customer_email    (customer_email),
                        INDEX idx_event_id          (event_id),
                        INDEX idx_session_id        (session_id),
                        INDEX idx_status            (status),
                        INDEX idx_created_at        (created_at),
                        Index idx_order_number       (order_number),
                        INDEX idx_event_date        (event_date)
);
create table order_items (
                             id                  VARCHAR(255) PRIMARY KEY,
                             order_id            VARCHAR(255) NOT NULL,   -- không FK (tự kiểm soát app)
                             ticket_type_id      VARCHAR(255) NOT NULL,
                             ticket_type_name    VARCHAR(255) NOT NULL,
                             unit_price          DECIMAL(15,2) NOT NULL,
                             quantity            INT NOT NULL default 0,
                             total_price         DECIMAL(15,2) NOT NULL,
                             INDEX idx_order_id        (order_id),
                             INDEX idx_ticket_type_id  (ticket_type_id)
);

-- =========================
-- REFUNDS (toàn bộ đơn)
-- =========================
CREATE TABLE order_refunds (
                               id                  VARCHAR(255) PRIMARY KEY,
                               order_id            VARCHAR(255) NOT NULL,   -- không FK (tự kiểm soát app)
                               refund_number       VARCHAR(50)  NOT NULL UNIQUE,
                               refund_amount       DECIMAL(15,2) NOT NULL,
                               refund_reason       VARCHAR(255),
                               status              ENUM('PENDING','COMPLETED','REJECTED')
                        NOT NULL DEFAULT 'PENDING',

                               requested_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                               processed_at        TIMESTAMP NULL,

                               INDEX idx_order_id        (order_id),
                               INDEX idx_refund_number   (refund_number),
                               INDEX idx_status          (status)
);
