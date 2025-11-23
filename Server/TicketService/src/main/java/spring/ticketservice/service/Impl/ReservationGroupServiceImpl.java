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
import spring.ticketservice.exception.InsufficientTicketDateException;
import spring.ticketservice.exception.InsufficientTicketQuantityException;
import spring.ticketservice.exception.ReservationAlreadyConvertedException;
import spring.ticketservice.exception.ReservationExpiredException;
import spring.ticketservice.exception.ReservationInvalidStateException;
import spring.ticketservice.exception.ReservationNotFoundException;
import spring.ticketservice.exception.ReservationOwnershipException;
import spring.ticketservice.exception.TicketTypeNotFoundException;
import spring.ticketservice.exception.TicketTypeSaleNotActiveException;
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
                // Debug: Log thông tin ticket type trước khi kiểm tra
                var ticketTypeOpt = ticketTypeRepository.findById(item.getTicketTypeId());
                if (ticketTypeOpt.isPresent()) {
                    var ticketType = ticketTypeOpt.get();
                    log.info("Checking ticket type {}: availableQuantity={}, totalQuantity={}, reservedQuantity={}, soldQuantity={}, isActive={}, saleStart={}, saleEnd={}, currentTime={}",
                            item.getTicketTypeId(),
                            ticketType.getAvailableQuantity(),
                            ticketType.getTotalQuantity(),
                            ticketType.getReservedQuantity(),
                            ticketType.getSoldQuantity(),
                            ticketType.getIsActive(),
                            ticketType.getSaleStartDatetime(),
                            ticketType.getSaleEndDatetime(),
                            now);
                } else {
                    log.warn("Ticket type {} not found in database", item.getTicketTypeId());
                }
                
                // Sync availableQuantity trước khi kiểm tra để đảm bảo tính nhất quán
                ticketTypeRepository.syncAvailableQuantity(item.getTicketTypeId());
                
                // Kiểm tra từng điều kiện riêng để có error message rõ ràng hơn
                var ticketTypeOpt2 = ticketTypeRepository.findById(item.getTicketTypeId());
                if (ticketTypeOpt2.isEmpty()) {
                    throw new TicketTypeNotFoundException(item.getTicketTypeId());
                }
                
                var ticketType = ticketTypeOpt2.get();
                
                // Kiểm tra isActive
                if (!ticketType.getIsActive()) {
                    log.warn("Ticket type {} is not active", item.getTicketTypeId());
                    throw new TicketTypeSaleNotActiveException(item.getTicketTypeId());
                }
                
                // Kiểm tra saleStartDatetime
                // Web đang check với session.saleStartDatetime (đã mở bán)
                // Server không nên check ticketType.saleStartDatetime vì có thể không khớp với session
                // Bỏ qua check saleStartDatetime vì web đã check với session.saleStartDatetime
                // Chỉ check saleEndDatetime để đảm bảo không bán quá hạn
                
                // Kiểm tra saleEndDatetime
                // Nếu ticketType.saleEndDatetime là NULL, thì không check (có thể check với session.saleEndDatetime ở web)
                // Chỉ check nếu ticketType có saleEndDatetime
                if (ticketType.getSaleEndDatetime() != null && 
                    (ticketType.getSaleEndDatetime().isBefore(now) || ticketType.getSaleEndDatetime().equals(now))) {
                    log.warn("Ticket type {} sale has ended: saleEnd={}, currentTime={}", 
                            item.getTicketTypeId(), ticketType.getSaleEndDatetime(), now);
                    throw new InsufficientTicketDateException(item.getTicketTypeId());
                }
                
                // Kiểm tra số lượng
                int calculatedAvailable = ticketType.getTotalQuantity() 
                        - (ticketType.getReservedQuantity() != null ? ticketType.getReservedQuantity() : 0)
                        - (ticketType.getSoldQuantity() != null ? ticketType.getSoldQuantity() : 0);
                
                if (calculatedAvailable < item.getQuantity()) {
                    log.warn("Ticket type {} insufficient quantity: available={}, requested={}", 
                            item.getTicketTypeId(), calculatedAvailable, item.getQuantity());
                    throw new InsufficientTicketQuantityException(item.getTicketTypeId(), item.getQuantity());
                }
                
                // Nếu tất cả điều kiện đều OK, tiếp tục
                log.debug("Ticket type {} passed all checks: available={}, requested={}", 
                        item.getTicketTypeId(), calculatedAvailable, item.getQuantity());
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
            try {
                // Log trạng thái trước khi cancel
                var ticketTypeBefore = ticketTypeRepository.findById(reservation.getTicketTypeId());
                if (ticketTypeBefore.isPresent()) {
                    var tt = ticketTypeBefore.get();
                    log.debug("BEFORE cancel Reservation {}: TicketType {} - reserved={}, available={}", 
                            reservation.getId(), reservation.getTicketTypeId(),
                            tt.getReservedQuantity(), tt.getAvailableQuantity());
                }
                
                int affected = ticketTypeRepository.releaseReservedTickets(
                        reservation.getTicketTypeId(), reservation.getQuantity());
                
                if (affected > 0) {
                    log.info("✅ Đã trả lại {} vé loại {} khi hủy Reservation {}", 
                            reservation.getQuantity(), reservation.getTicketTypeId(), reservation.getId());
                } else {
                    log.warn("⚠️ Không update row nào khi hủy Reservation {} - TicketType có thể không tồn tại", 
                            reservation.getId());
                }
                reservation.setStatus(ReservationStatus.CANCELLED);
            } catch (Exception e) {
                log.error("❌ Lỗi khi trả vé cho Reservation {}: {}", 
                        reservation.getId(), e.getMessage(), e);
                reservation.setStatus(ReservationStatus.CANCELLED);
            }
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
    @Transactional
        public int expireReservations() {
        LocalDateTime now = LocalDateTime.now();
        log.info("Checking for expired reservations at: {}", now);
        
        // Debug: Kiểm tra tất cả ACTIVE reservations
        List<ReservationGroupEntity> allActive = reservationGroupRepository.findByStatus(ReservationGroupStatus.ACTIVE);
        log.info("Total ACTIVE reservations: {}", allActive.size());
        if (!allActive.isEmpty()) {
            for (ReservationGroupEntity g : allActive) {
                log.info("  - Reservation {} expires at: {} (now={}, expired={})", 
                        g.getId(), g.getExpiresAt(), now, g.getExpiresAt().isBefore(now) || g.getExpiresAt().equals(now));
            }
        }
        
        // Tìm tất cả ReservationGroup ACTIVE đã hết hạn
        List<ReservationGroupEntity> expiredGroups = reservationGroupRepository.findGroupsToExpire(
                ReservationGroupStatus.ACTIVE, now);
        
        log.info("Found {} expired reservations (status=ACTIVE, expiresAt <= {})",
                expiredGroups.size(), now);
        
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
                
                log.info("📦 ReservationGroup {} has {} ACTIVE items to release", 
                        group.getId(), reservations.size());
                
                if (reservations.isEmpty()) {
                    log.warn("⚠️ No ACTIVE items found for expired group {}. Checking all items...", 
                            group.getId());
                    List<TicketReservationEntity> allItems = ticketReservationRepository.findByGroupId(group.getId());
                    log.info("  Total items in group: {}", allItems.size());
                    for (TicketReservationEntity item : allItems) {
                        log.info("    - Item {}: status={}, expiresAt={}", 
                                item.getId(), item.getStatus(), item.getExpiresAt());
                    }
                }
                
                // Trả lại vé cho từng reservation item
                for (TicketReservationEntity reservation : reservations) {
                    try {
                        // Log trạng thái TRƯỚC khi release
                        var ticketTypeBefore = ticketTypeRepository.findById(reservation.getTicketTypeId());
                        if (ticketTypeBefore.isPresent()) {
                            var tt = ticketTypeBefore.get();
                            log.info("BEFORE release Reservation {}: TicketType {} - reserved={}, available={}, sold={}, total={}", 
                                    reservation.getId(),
                                    reservation.getTicketTypeId(),
                                    tt.getReservedQuantity(),
                                    tt.getAvailableQuantity(),
                                    tt.getSoldQuantity(),
                                    tt.getTotalQuantity());
                        } else {
                            log.error("TicketType {} không tồn tại khi release Reservation {}", 
                                    reservation.getTicketTypeId(), reservation.getId());
                        }
                        
                        int affected = ticketTypeRepository.releaseReservedTickets(
                                reservation.getTicketTypeId(), 
                                reservation.getQuantity()
                        );
                        
                        // Log trạng thái SAU khi release
                        var ticketTypeAfter = ticketTypeRepository.findById(reservation.getTicketTypeId());
                        if (ticketTypeAfter.isPresent()) {
                            var tt = ticketTypeAfter.get();
                            log.info("AFTER release Reservation {}: TicketType {} - reserved={}, available={}, sold={}, total={}, affected={}", 
                                    reservation.getId(),
                                    reservation.getTicketTypeId(),
                                    tt.getReservedQuantity(),
                                    tt.getAvailableQuantity(),
                                    tt.getSoldQuantity(),
                                    tt.getTotalQuantity(),
                                    affected);
                        }
                        
                        if (affected > 0) {
                            log.info("Đã trả lại {} vé loại {} từ Reservation {}",
                                    reservation.getQuantity(), 
                                    reservation.getTicketTypeId(), 
                                    reservation.getId());
                            reservation.setStatus(ReservationStatus.EXPIRED);
                        } else {
                            log.warn("Query không update row nào cho Reservation {} - TicketType có thể không tồn tại",
                                    reservation.getId());
                            reservation.setStatus(ReservationStatus.EXPIRED);
                        }
                    } catch (Exception e) {
                        log.error("Lỗi khi trả vé cho Reservation {}: {}",
                                reservation.getId(), e.getMessage(), e);
                        reservation.setStatus(ReservationStatus.EXPIRED);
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