package com.parking.repository;

import com.parking.entity.ParkingSession;
import com.parking.enums.SessionStatus;
import com.parking.enums.VehicleType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ParkingSessionRepository extends JpaRepository<ParkingSession, Long> {

    long countByStatus(SessionStatus status);

    long countByStatusAndVehicle_VehicleType(SessionStatus status, VehicleType vehicleType);

    Optional<ParkingSession> findByVehicle_LicensePlateAndStatus(String licensePlate, SessionStatus status);

    @Query("SELECT ps FROM ParkingSession ps JOIN FETCH ps.vehicle " +
           "WHERE (:status IS NULL OR ps.status = :status) " +
           "AND (:licensePlate IS NULL OR ps.vehicle.licensePlate LIKE %:licensePlate%) " +
           "AND (:startDate IS NULL OR ps.entryTime >= :startDate) " +
           "AND (:endDate IS NULL OR ps.entryTime <= :endDate)")
    Page<ParkingSession> findWithFilters(
            @Param("status") SessionStatus status,
            @Param("licensePlate") String licensePlate,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            Pageable pageable);

    @Query("SELECT COALESCE(SUM(ps.totalFee), 0) FROM ParkingSession ps " +
           "WHERE ps.status = 'OUT' AND ps.exitTime >= :startDate AND ps.exitTime <= :endDate")
    BigDecimal sumRevenueByDateRange(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);

    @Query("SELECT COUNT(ps) FROM ParkingSession ps " +
           "WHERE ps.entryTime >= :startDate AND ps.entryTime <= :endDate")
    long countEntriesByDateRange(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);

    @Query("SELECT COUNT(ps) FROM ParkingSession ps " +
           "WHERE ps.status = 'OUT' AND ps.exitTime >= :startDate AND ps.exitTime <= :endDate")
    long countExitsByDateRange(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);

    @Query("SELECT ps FROM ParkingSession ps JOIN FETCH ps.vehicle " +
           "ORDER BY ps.entryTime DESC")
    List<ParkingSession> findTopRecent(Pageable pageable);

    @Query("SELECT ps.vehicle.vehicleType, COUNT(ps) FROM ParkingSession ps " +
           "WHERE ps.entryTime >= :startDate AND ps.entryTime <= :endDate " +
           "GROUP BY ps.vehicle.vehicleType")
    List<Object[]> countByVehicleTypeAndDateRange(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);

    @Query("SELECT DATE(ps.exitTime) as day, " +
           "COUNT(ps) as count, " +
           "SUM(ps.totalFee) as revenue " +
           "FROM ParkingSession ps " +
           "WHERE ps.status = 'OUT' " +
           "AND ps.exitTime >= :startDate AND ps.exitTime <= :endDate " +
           "GROUP BY DATE(ps.exitTime) ORDER BY day")
    List<Object[]> getDailyRevenue(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);

    List<ParkingSession> findByStatusAndExitTimeBetween(
            SessionStatus status, LocalDateTime start, LocalDateTime end);
}
