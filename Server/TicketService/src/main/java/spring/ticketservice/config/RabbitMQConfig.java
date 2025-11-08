package spring.ticketservice.config;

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

    // Phải khớp với EventService
    public static final String EVENT_EXCHANGE_NAME = "event_exchange";

    // Queue và Key cho nghiệp vụ này
    public static final String EVENT_CANCELLED_QUEUE = "q.ticket.event_cancelled";
    public static final String EVENT_CANCELLED_ROUTING_KEY = "event.cancelled";

    // Ticket exchange cho các sự kiện liên quan đến vé
    public static final String TICKET_EXCHANGE_NAME = "ticket_exchange";
    public static final String TICKET_REFUND_REQUESTED_ROUTING_KEY = "ticket.refund.requested";

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public TopicExchange eventExchange() {
        return new TopicExchange(EVENT_EXCHANGE_NAME, true, false);
    }

    @Bean
    public Queue eventCancelledQueue() {
        return new Queue(EVENT_CANCELLED_QUEUE, true);
    }

    @Bean
    public Binding eventCancelledBinding(Queue eventCancelledQueue, TopicExchange eventExchange) {
        return BindingBuilder
                .bind(eventCancelledQueue)
                .to(eventExchange)
                .with(EVENT_CANCELLED_ROUTING_KEY);
    }

    // Exchange cho các sự kiện liên quan đến vé (refund, cancel, etc.)
    @Bean
    public TopicExchange ticketExchange() {
        return new TopicExchange(TICKET_EXCHANGE_NAME, true, false);
    }
}
