package com.ticketify.notification.config;
// package com.ticketify.notification.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    // Phải khớp với UserService
    public static final String USER_EXCHANGE_NAME = "user_exchange";

    // Tên Queue và Routing Key cho nghiệp vụ này
    public static final String USER_REGISTERED_QUEUE = "q.notification.user_registered";
    public static final String USER_REGISTERED_ROUTING_KEY = "user.registered";

    /**
     * Bean này rất quan trọng.
     * Nó bảo RabbitMQ chuyển đổi tin nhắn JSON (từ UserService)
     * thành class DTO Java (UserRegisteredEvent).
     */
    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    // 1. Khai báo Exchange (Để chắc chắn nó tồn tại)
    @Bean
    public TopicExchange userExchange() {
        return new TopicExchange(USER_EXCHANGE_NAME, true, false);
    }

    // 2. Khai báo Queue (Hàng đợi)
    @Bean
    public Queue userRegisteredQueue() {
        // durable = true (Queue sẽ tồn tại sau khi RabbitMQ restart)
        return new Queue(USER_REGISTERED_QUEUE, true);
    }

    // 3. Khai báo Binding (Liên kết)
    @Bean
    public Binding userRegisteredBinding(Queue userRegisteredQueue, TopicExchange userExchange) {
        return BindingBuilder
                .bind(userRegisteredQueue)
                .to(userExchange)
                .with(USER_REGISTERED_ROUTING_KEY);
    }
}
