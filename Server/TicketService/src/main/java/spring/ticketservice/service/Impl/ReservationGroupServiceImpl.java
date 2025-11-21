package spring.ticketservice.service.Impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import spring.ticketservice.contanst.ReservationGroupStatus;
import spring.ticketservice.contanst.ReservationStatus;
import spring.ticketservice.contanst.TicketStatus;
import spring.ticketservice.dto.request.ReservationGroupCancelRequest;
import spring.ticketservice.dto.request.ReservationGroupConvertRequest;
import spring.ticketservice.dto.request.ReservationGroupCreateRequest;
import spring.ticketservice.dto.request.ReservationItemRequest;
import spring.ticketservice.dto.response.ReservationGroupDetailResponse;
import spring.ticketservice.dto.response.ReservationGroupResponse;
import spring.ticketservice.entity.ReservationGroupEntity;
import spring.ticketservice.entity.TicketEntity;
import spring.ticketservice.entity.TicketReservationEntity;
import spring.ticketservice.exception.InsufficientTicketQuantityException;
import spring.ticketservice.exception.ReservationAlreadyConvertedException;
import spring.ticketservice.exception.ReservationExpiredException;
import spring.ticketservice.exception.ReservationInvalidStateException;
import spring.ticketservice.exception.ReservationNotFoundException;
import spring.ticketservice.exception.ReservationOwnershipException;
import spring.ticketservice.mapper.ReservationGroupMapper;
import spring.ticketservice.repository.*;
import spring.ticketservice.service.ReservationGroupService;
import spring.ticketservice.service.TicketQrCodeService;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;


@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class ReservationGroupServiceImpl implements ReservationGroupService {

    private final ReservationGroupRepository reservationGroupRepository;
    private final TicketReservationRepository ticketReservationRepository;
    private final TicketTypeRepository ticketTypeRepository;
    private final TicketRepository ticketRepository;
    private final TicketQrCodeService ticketQrCodeService;
    private final ReservationGroupMapper reservationGroupMapper;
    private final TicketQrCodeRepository ticketQrCodeRepository;


    @Override
    public ReservationGroupResponse createReservationGroup(ReservationGroupCreateRequest request) {
        LocalDateTime now = LocalDateTime.now();
        int holdMinutes = request.getHoldMinutes() != null ? request.getHoldMinutes() : 15;
        LocalDateTime expiresAt = now.plusMinutes(holdMinutes);

        Map<String, Integer> reservedTracker = new HashMap<>();

        try {
            for (ReservationItemRequest item : request.getItems()) {
                ticketTypeRepository.findSaleableForQuantity(item.getTicketTypeId(), item.getQuantity(), now)
                        .orElseThrow(() -> new InsufficientTicketQuantityException(
                                item.getTicketTypeId(), item.getQuantity()));
            }

            for (ReservationItemRequest item : request.getItems()) {
                int affected = ticketTypeRepository.reserveTickets(item.getTicketTypeId(), item.getQuantity());
                if (affected == 0) {
                    throw new InsufficientTicketQuantityException(item.getTicketTypeId(), item.getQuantity());
                }
                reservedTracker.merge(item.getTicketTypeId(), item.getQuantity(), Integer::sum);
            }

            int totalQuantity = request.getItems().stream()
                    .mapToInt(ReservationItemRequest::getQuantity)
                    .sum();

            ReservationGroupEntity group = ReservationGroupEntity.builder()
                    .eventId(request.getEventId())
                    .sessionId(request.getSessionId())
                    .userId(request.getUserId())
                    .expiresAt(expiresAt)
                    .totalQuantity(totalQuantity)
                    .status(ReservationGroupStatus.ACTIVE)
                    .build();

            ReservationGroupEntity savedGroup = reservationGroupRepository.save(group);

            List<TicketReservationEntity> reservations = request.getItems()
                    .stream()
                    .map(item -> TicketReservationEntity.builder()
                            .group(savedGroup)
                            .ticketTypeId(item.getTicketTypeId())
                            .quantity(item.getQuantity())
                            .status(ReservationStatus.ACTIVE)
                            .reservedAt(now)
                            .expiresAt(expiresAt)
                            .build())
                    .toList();

            List<TicketReservationEntity> savedReservations = ticketReservationRepository.saveAll(reservations);
            savedGroup.setItems(savedReservations);

            return reservationGroupMapper.toResponse(savedGroup);
        } catch (RuntimeException ex) {
            reservedTracker.forEach(ticketTypeRepository::releaseReservedTickets);
            throw ex;
        }
    }

    @Override
    @Transactional(readOnly = true)
    public ReservationGroupDetailResponse getReservationGroup(String groupId) {
        ReservationGroupEntity group = reservationGroupRepository.findById(groupId)
                .orElseThrow(() -> new ReservationNotFoundException(groupId));
        group.setItems(ticketReservationRepository.findByGroupId(groupId));
        return reservationGroupMapper.toDetail(group);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReservationGroupResponse> getActiveGroupsByUser(String userId) {
        LocalDateTime now = LocalDateTime.now();
        return reservationGroupRepository.findActiveGroups(userId, now)
                .stream()
                .map(reservationGroupMapper::toResponse)
                .toList();
    }

    @Override
    public void cancelReservationGroup(String groupId, ReservationGroupCancelRequest request) {
        ReservationGroupEntity group = reservationGroupRepository.findById(groupId)
                .orElseThrow(() -> new ReservationNotFoundException(groupId));

        if (group.getStatus() != ReservationGroupStatus.ACTIVE) {
            return;
        }

        List<TicketReservationEntity> activeReservations =
                ticketReservationRepository.findByGroupIdAndStatus(groupId, ReservationStatus.ACTIVE);

        for (TicketReservationEntity reservation : activeReservations) {
            ticketTypeRepository.releaseReservedTickets(reservation.getTicketTypeId(), reservation.getQuantity());
            reservation.setStatus(ReservationStatus.CANCELLED);
        }

        ticketReservationRepository.saveAll(activeReservations);
        group.setStatus(ReservationGroupStatus.CANCELLED);
        if (request != null) {
            group.setNote(request.getReason());
        }
        reservationGroupRepository.save(group);
    }

    @Override
    public void convertReservationGroup(String groupId, ReservationGroupConvertRequest request) {
        ReservationGroupEntity group = reservationGroupRepository.findById(groupId)
                .orElseThrow(() -> new ReservationNotFoundException(groupId));

        if (!group.getUserId().equals(request.getUserId())) {
            throw new ReservationOwnershipException(groupId);
        }

        if (group.getStatus() == ReservationGroupStatus.CONVERTED) {
            throw new ReservationAlreadyConvertedException(groupId);
        }
        if (group.getStatus() == ReservationGroupStatus.EXPIRED) {
            throw new ReservationExpiredException(groupId);
        }
        if (group.getStatus() == ReservationGroupStatus.CANCELLED) {
            throw new ReservationInvalidStateException(groupId, group.getStatus());
        }
        if (group.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ReservationExpiredException(groupId);
        }

        List<TicketReservationEntity> reservations =
                ticketReservationRepository.findByGroupIdAndStatus(groupId, ReservationStatus.ACTIVE);

        if (reservations.isEmpty()) {
            throw new ReservationNotFoundException(groupId);
        }

        for (TicketReservationEntity reservation : reservations) {
            int affected = ticketTypeRepository.convertReservedToSold(
                    reservation.getTicketTypeId(), reservation.getQuantity());
            if (affected == 0) {
                throw new InsufficientTicketQuantityException(
                        reservation.getTicketTypeId(), reservation.getQuantity());
            }

            for (int i = 0; i < reservation.getQuantity(); i++) {
                TicketEntity ticket = TicketEntity.builder()
                        .eventId(group.getEventId())
                        .sessionId(group.getSessionId())
                        .ticketTypeId(reservation.getTicketTypeId())
                        .orderId(request.getOrderId())
                        .ownerUserId(group.getUserId())
                        .ownerName(request.getOwnerName())
                        .ownerEmail(request.getOwnerEmail())
                        .ownerPhone(request.getOwnerPhone())
                        .status(TicketStatus.SOLD)
                        .build();
                TicketEntity savedTicket = ticketRepository.save(ticket);
                ticketQrCodeService.generateTicketQrCode(savedTicket.getId(),false);
            }

            reservation.setStatus(ReservationStatus.CONVERTED);
            ticketReservationRepository.save(reservation);
        }

        group.setStatus(ReservationGroupStatus.CONVERTED);
        group.setOrderId(request.getOrderId());
        reservationGroupRepository.save(group);
    }

    @Override
    public void expireReservationGroups() {
        LocalDateTime now = LocalDateTime.now();
        List<ReservationGroupEntity> groups = reservationGroupRepository.findGroupsToExpire(
                ReservationGroupStatus.ACTIVE, now);
        for (ReservationGroupEntity group : groups) {
            List<TicketReservationEntity> reservations =
                    ticketReservationRepository.findActiveItems(group.getId(), now);

            for (TicketReservationEntity reservation : reservations) {
                ticketTypeRepository.releaseReservedTickets(reservation.getTicketTypeId(), reservation.getQuantity());
                reservation.setStatus(ReservationStatus.EXPIRED);
            }

            ticketReservationRepository.saveAll(reservations);
            group.setStatus(ReservationGroupStatus.EXPIRED);
            reservationGroupRepository.save(group);
        }
    }

    @Override
    @Transactional
    public int expireReservations() {
        LocalDateTime now = LocalDateTime.now();
        
        // Tìm tất cả ReservationGroup ACTIVE đã hết hạn
        List<ReservationGroupEntity> expiredGroups = reservationGroupRepository.findGroupsToExpire(
                ReservationGroupStatus.ACTIVE, now);
        
        if (expiredGroups.isEmpty()) {
            return 0;
        }
        
        log.info("Tìm thấy {} ReservationGroup hết hạn, bắt đầu xử lý...", expiredGroups.size());
        int totalExpired = 0;
        
        for (ReservationGroupEntity group : expiredGroups) {
            try {
                // Lấy tất cả reservation items của group
                List<TicketReservationEntity> reservations =
                        ticketReservationRepository.findActiveItems(group.getId(), now);
                
                // Trả lại vé cho từng reservation item
                for (TicketReservationEntity reservation : reservations) {
                    try {
                        int released = ticketTypeRepository.releaseReservedTickets(
                                reservation.getTicketTypeId(), 
                                reservation.getQuantity()
                        );
                        
                        if (released > 0) {
                            log.debug("Đã trả lại {} vé loại {} từ Reservation {}", 
                                    reservation.getQuantity(), 
                                    reservation.getTicketTypeId(), 
                                    reservation.getId());
                        }
                        
                        reservation.setStatus(ReservationStatus.EXPIRED);
                    } catch (Exception e) {
                        log.error("Lỗi khi trả vé cho Reservation {}: {}", 
                                reservation.getId(), e.getMessage());
                        // Tiếp tục xử lý các reservation khác
                    }
                }
                
                // Lưu tất cả reservation items
                ticketReservationRepository.saveAll(reservations);
                
                // Cập nhật trạng thái group
                group.setStatus(ReservationGroupStatus.EXPIRED);
                reservationGroupRepository.save(group);
                
                totalExpired++;
                log.info("Đã hủy ReservationGroup {} (User: {}, Event: {})", 
                        group.getId(), group.getUserId(), group.getEventId());
                
            } catch (Exception e) {
                log.error("Lỗi nghiêm trọng khi xử lý ReservationGroup {}: {}", 
                        group.getId(), e.getMessage(), e);
                // Tiếp tục xử lý các group khác
            }
        }
        
        log.info("Hoàn thành xử lý hết hạn: {}/{} ReservationGroup đã được hủy thành công", 
                totalExpired, expiredGroups.size());
        
        return totalExpired;
    }
}