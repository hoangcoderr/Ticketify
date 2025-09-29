package spring.ticketservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import spring.ticketservice.contanst.ReservationGroupStatus;
import spring.ticketservice.entity.ReservationGroupEntity;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReservationGroupRepository extends JpaRepository<ReservationGroupEntity, String> {

    List<ReservationGroupEntity> findByUserIdAndStatus(String userId, ReservationGroupStatus status);

    @Query("SELECT g FROM ReservationGroupEntity g WHERE g.userId = :userId " +
            "AND g.status = 'ACTIVE' AND g.expiresAt > :now")
    List<ReservationGroupEntity> findActiveGroups(@Param("userId") String userId,
                                                  @Param("now") LocalDateTime now);

    @Query("SELECT g FROM ReservationGroupEntity g WHERE g.status = :status AND g.expiresAt <= :cutoff")
    List<ReservationGroupEntity> findGroupsToExpire(@Param("status") ReservationGroupStatus status,
                                                    @Param("cutoff") LocalDateTime cutoff);

    Optional<ReservationGroupEntity> findByIdAndStatus(String id, ReservationGroupStatus status);

    @Modifying
    @Query("UPDATE ReservationGroupEntity g SET g.status = :status WHERE g.id = :groupId")
    int updateStatus(@Param("groupId") String groupId,
                     @Param("status") ReservationGroupStatus status);
}