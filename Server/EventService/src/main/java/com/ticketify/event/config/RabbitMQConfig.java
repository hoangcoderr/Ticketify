package com.ticketify.event.config;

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

    // Tên Exchange mà EventService sẽ publish
    public static final String EVENT_EXCHANGE_NAME = "event_exchange";

    public static final String EVENT_VIEWED_QUEUE = "q.event.view_logger";
    public static final String EVENT_VIEWED_ROUTING_KEY = "event.viewed";

    // Bean chuyển đổi JSON
    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    // Khai báo Exchange
    @Bean
    public TopicExchange eventExchange() {
        // durable = true, autoDelete = false
        return new TopicExchange(EVENT_EXCHANGE_NAME, true, false);
    }
    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(jsonMessageConverter());
        return template;
    }

    @Bean
    public Queue eventViewedQueue() {
        return new Queue(EVENT_VIEWED_QUEUE, true);
    }

    @Bean
    public Binding eventViewedBinding(Queue eventViewedQueue, TopicExchange eventExchange) {
        return BindingBuilder
                .bind(eventViewedQueue)
                .to(eventExchange)
                .with(EVENT_VIEWED_ROUTING_KEY);
    }
}
