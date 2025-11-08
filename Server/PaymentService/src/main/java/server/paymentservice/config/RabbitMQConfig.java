package server.paymentservice.config;
// package server.paymentservice.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    // 1. Phải khớp với OrderService
    public static final String ORDER_EXCHANGE_NAME = "order_exchange";
    public static final String PAYMENT_EXCHANGE_NAME = "payment_exchange";
    public static final String TICKET_EXCHANGE_NAME = "ticket_exchange";
    
    // 2. Tên Queue và Routing Key cho nghiệp vụ này
    public static final String ORDER_CREATED_QUEUE = "q.payment.order_created";
    public static final String ORDER_CREATED_ROUTING_KEY = "order.created";
    
    // 3. Queue và Routing Key cho order completed (để tích lũy doanh thu)
    public static final String ORDER_COMPLETED_QUEUE = "q.payment.order_completed";
    public static final String ORDER_COMPLETED_ROUTING_KEY = "order.completed";
    
    // 4. Queue và Routing Key cho ticket refund
    public static final String TICKET_REFUND_REQUESTED_QUEUE = "q.payment.ticket_refund_requested";
    public static final String TICKET_REFUND_REQUESTED_ROUTING_KEY = "ticket.refund.requested";

    // 5. Routing Key cho refund completed event
    public static final String REFUND_COMPLETED_ROUTING_KEY = "payment.refund.completed";

    // 6. Queue và Routing Key cho payout (nội bộ PaymentService)
    public static final String PAYOUT_REQUEST_CREATED_QUEUE = "q.payment.payout_request_created";
    public static final String PAYOUT_REQUEST_CREATED_ROUTING_KEY = "payment.payout.request_created";

    // 7. Routing Key cho payout completed event (gửi cho NotificationService)
    public static final String PAYOUT_COMPLETED_ROUTING_KEY = "payment.payout.completed";

    // 8. Bean chuyển đổi JSON
    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    // 6. Khai báo Exchange (Để chắc chắn nó tồn tại)
    @Bean
    public TopicExchange orderExchange() {
        return new TopicExchange(ORDER_EXCHANGE_NAME, true, false);
    }

    @Bean
    public TopicExchange paymentExchange() {
        return new TopicExchange(PAYMENT_EXCHANGE_NAME, true, false);
    }

    @Bean
    public TopicExchange ticketExchange() {
        return new TopicExchange(TICKET_EXCHANGE_NAME, true, false);
    }

    // 7. Khai báo Queue (Hàng đợi)
    @Bean
    public Queue orderCreatedQueue() {
        return new Queue(ORDER_CREATED_QUEUE, true);
    }

    @Bean
    public Queue orderCompletedQueue() {
        return new Queue(ORDER_COMPLETED_QUEUE, true);
    }

    @Bean
    public Queue ticketRefundRequestedQueue() {
        return new Queue(TICKET_REFUND_REQUESTED_QUEUE, true);
    }

    @Bean
    public Queue payoutRequestCreatedQueue() {
        return new Queue(PAYOUT_REQUEST_CREATED_QUEUE, true);
    }

    // 8. Khai báo Binding (Liên kết Queue với Exchange)
    @Bean
    public Binding orderCreatedBinding(Queue orderCreatedQueue, TopicExchange orderExchange) {
        return BindingBuilder
                .bind(orderCreatedQueue)
                .to(orderExchange)
                .with(ORDER_CREATED_ROUTING_KEY);
    }

    @Bean
    public Binding orderCompletedBinding(Queue orderCompletedQueue, TopicExchange orderExchange) {
        return BindingBuilder
                .bind(orderCompletedQueue)
                .to(orderExchange)
                .with(ORDER_COMPLETED_ROUTING_KEY);
    }

    @Bean
    public Binding ticketRefundRequestedBinding(Queue ticketRefundRequestedQueue, TopicExchange ticketExchange) {
        return BindingBuilder
                .bind(ticketRefundRequestedQueue)
                .to(ticketExchange)
                .with(TICKET_REFUND_REQUESTED_ROUTING_KEY);
    }

    @Bean
    public Binding payoutRequestCreatedBinding(Queue payoutRequestCreatedQueue, TopicExchange paymentExchange) {
        return BindingBuilder
                .bind(payoutRequestCreatedQueue)
                .to(paymentExchange)
                .with(PAYOUT_REQUEST_CREATED_ROUTING_KEY);
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(jsonMessageConverter());
        return template;
    }
}
