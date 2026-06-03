package com.parking.repository;

import com.parking.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    @Query("SELECT al FROM AuditLog al LEFT JOIN FETCH al.user " +
           "WHERE (:userId IS NULL OR al.user.id = :userId) " +
           "AND (:action IS NULL OR al.action LIKE %:action%) " +
           "AND (:startDate IS NULL OR al.timestamp >= :startDate) " +
           "AND (:endDate IS NULL OR al.timestamp <= :endDate) " +
           "ORDER BY al.timestamp DESC")
    Page<AuditLog> findWithFilters(
            @Param("userId") Long userId,
            @Param("action") String action,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            Pageable pageable);
}
