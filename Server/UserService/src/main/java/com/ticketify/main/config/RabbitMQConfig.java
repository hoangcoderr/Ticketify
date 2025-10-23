package com.ticketify.main.config;

import org.springframework.amqp.core.TopicExchange;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    // Tên Exchange mà UserService sẽ publish
    public static final String USER_EXCHANGE_NAME = "user_exchange";

    @Bean
    public TopicExchange userExchange() {
        // Khai báo một Topic Exchange bền (durable)
        return new TopicExchange(USER_EXCHANGE_NAME, true, false);
    }
}
