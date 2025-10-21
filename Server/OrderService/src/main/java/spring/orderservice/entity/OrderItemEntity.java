package spring.orderservice.entity;

import java.math.BigDecimal;

import jakarta.persistence.*;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "order_items",
        indexes = {
                @Index(name = "idx_order_id", columnList = "order_id"),
                @Index(name = "idx_ticket_type_id", columnList = "ticket_type_id")
        }
)
@Getter
@Setter
@NoArgsConstructor
public class OrderItemEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    // Không dùng FK / quan hệ
    @Column(name = "order_id", nullable = false, length = 255)
    private String orderId;

    @Column(name = "ticket_type_id", nullable = false, length = 255)
    private String ticketTypeId;

    @Column(name = "ticket_type_name", nullable = false, length = 255)
    private String ticketTypeName;

    @Column(name = "unit_price", nullable = false, precision = 15, scale = 2)
    private BigDecimal unitPrice;

    @Column(name = "quantity", nullable = false)
    private Integer quantity;

    @Column(name = "total_price", nullable = false, precision = 15, scale = 2)
    private BigDecimal totalPrice;
}