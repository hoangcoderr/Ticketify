package spring.orderservice.mapper;

import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;
import spring.orderservice.dto.response.OrderItemResponse;
import spring.orderservice.dto.response.OrderResponse;
import spring.orderservice.dto.response.OrderSummaryResponse;
import spring.orderservice.entity.OrderEntity;
import spring.orderservice.entity.OrderItemEntity;

import java.util.List;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class OrderMapper {
    private final ModelMapper modelMapper;
    public OrderResponse toOrderResponse(OrderEntity orderEntity) {
        OrderResponse orderResponse = modelMapper.map(orderEntity, OrderResponse.class);
        orderResponse.setOrderId(orderEntity.getId());

        return orderResponse;
    }
    public OrderSummaryResponse toOrderSummaryResponse(OrderEntity orderEntity) {
        OrderSummaryResponse orderSummaryResponse =
                 modelMapper.map(orderEntity, OrderSummaryResponse.class);
        orderSummaryResponse.setOrderId(orderEntity.getId());
        return orderSummaryResponse;
    }
    public OrderItemResponse toOrderItemResponse(OrderItemEntity itemEntity) {
        return modelMapper.map(itemEntity, OrderItemResponse.class);
    }
    public List<OrderItemResponse> toOrderItemResponseList(List<OrderItemEntity> items) {
        return items.stream()
                .map(this::toOrderItemResponse)
                .collect(Collectors.toList());
    }
}
