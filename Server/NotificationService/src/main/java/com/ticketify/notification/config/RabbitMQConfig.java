package com.ticketify.notification.config;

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

    // --- Tên Exchange ---
    public static final String USER_EXCHANGE_NAME = "user_exchange";
    public static final String ORDER_EXCHANGE_NAME = "order_exchange";
    public static final String EVENT_EXCHANGE_NAME = "event_exchange";
    public static final String PAYMENT_EXCHANGE_NAME = "payment_exchange";

    // --- Tên Queue & Routing Key cho User ---
    public static final String USER_REGISTERED_QUEUE = "q.notification.user_registered";
    public static final String USER_REGISTERED_ROUTING_KEY = "user.registered";

    // --- Tên Queue & Routing Key cho Order ---
    public static final String ORDER_COMPLETED_QUEUE = "q.notification.order_completed";
    public static final String ORDER_COMPLETED_ROUTING_KEY = "order.completed";
    public static final String ORDER_CANCELLED_QUEUE = "q.notification.order_cancelled";
    public static final String ORDER_CANCELLED_ROUTING_KEY = "order.cancelled";
    public static final String ORDER_FAILED_QUEUE = "q.notification.order_failed";
    public static final String ORDER_FAILED_ROUTING_KEY = "order.failed";

    // --- Tên Queue & Routing Key cho Event ---
    public static final String EVENT_CANCELLED_QUEUE = "q.notification.event_cancelled";
    public static final String EVENT_CANCELLED_ROUTING_KEY = "event.cancelled";

    // --- Tên Queue & Routing Key cho Payment/Refund ---
    public static final String REFUND_COMPLETED_QUEUE = "q.notification.refund_completed";
    public static final String REFUND_COMPLETED_ROUTING_KEY = "payment.refund.completed";

    // --- Tên Queue & Routing Key cho Payment/Payout ---
    public static final String PAYOUT_COMPLETED_QUEUE = "q.notification.payout_completed";
    public static final String PAYOUT_COMPLETED_ROUTING_KEY = "payment.payout.completed";

    // Bean chuyển đổi JSON
    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    // --- Khai báo Exchange (Chỉ 1 bean cho mỗi exchange) ---
    @Bean
    public TopicExchange userExchange() {
        return new TopicExchange(USER_EXCHANGE_NAME, true, false);
    }

    @Bean
    public TopicExchange orderExchange() {
        return new TopicExchange(ORDER_EXCHANGE_NAME, true, false);
    }

    // --- Khai báo Queues ---
    @Bean
    public Queue userRegisteredQueue() {
        return new Queue(USER_REGISTERED_QUEUE, true);
    }

    @Bean
    public Queue orderCompletedQueue() {
        return new Queue(ORDER_COMPLETED_QUEUE, true);
    }

    @Bean
    public Queue orderCancelledQueue() {
        return new Queue(ORDER_CANCELLED_QUEUE, true);
    }

    @Bean
    public Queue orderFailedQueue() {
        return new Queue(ORDER_FAILED_QUEUE, true);
    }

    // --- Khai báo Bindings ---
    @Bean
    public Binding userRegisteredBinding(Queue userRegisteredQueue, TopicExchange userExchange) {
        return BindingBuilder
                .bind(userRegisteredQueue)
                .to(userExchange)
                .with(USER_REGISTERED_ROUTING_KEY);
    }

    @Bean
    public Binding orderCompletedBinding(Queue orderCompletedQueue, TopicExchange orderExchange) {
        return BindingBuilder
                .bind(orderCompletedQueue)
                .to(orderExchange)
                .with(ORDER_COMPLETED_ROUTING_KEY);
    }

    @Bean
    public Binding orderCancelledBinding(Queue orderCancelledQueue, TopicExchange orderExchange) {
        return BindingBuilder
                .bind(orderCancelledQueue)
                .to(orderExchange)
                .with(ORDER_CANCELLED_ROUTING_KEY);
    }

    @Bean
    public Binding orderFailedBinding(Queue orderFailedQueue, TopicExchange orderExchange) {
        return BindingBuilder
                .bind(orderFailedQueue)
                .to(orderExchange)
                .with(ORDER_FAILED_ROUTING_KEY);
    }
    @Bean
    public TopicExchange eventExchange() {
        return new TopicExchange(EVENT_EXCHANGE_NAME, true, false);
    }

    @Bean
    public TopicExchange paymentExchange() {
        return new TopicExchange(PAYMENT_EXCHANGE_NAME, true, false);
    }

    @Bean
    public Queue eventCancelledQueue() {
        return new Queue(EVENT_CANCELLED_QUEUE, true);
    }

    @Bean
    public Queue refundCompletedQueue() {
        return new Queue(REFUND_COMPLETED_QUEUE, true);
    }

    @Bean
    public Queue payoutCompletedQueue() {
        return new Queue(PAYOUT_COMPLETED_QUEUE, true);
    }

    @Bean
    public Binding eventCancelledBinding(Queue eventCancelledQueue, TopicExchange eventExchange) {
        return BindingBuilder
                .bind(eventCancelledQueue)
                .to(eventExchange)
                .with(EVENT_CANCELLED_ROUTING_KEY);
    }

    @Bean
    public Binding refundCompletedBinding(Queue refundCompletedQueue, TopicExchange paymentExchange) {
        return BindingBuilder
                .bind(refundCompletedQueue)
                .to(paymentExchange)
                .with(REFUND_COMPLETED_ROUTING_KEY);
    }

    @Bean
    public Binding payoutCompletedBinding(Queue payoutCompletedQueue, TopicExchange paymentExchange) {
        return BindingBuilder
                .bind(payoutCompletedQueue)
                .to(paymentExchange)
                .with(PAYOUT_COMPLETED_ROUTING_KEY);
    }
}