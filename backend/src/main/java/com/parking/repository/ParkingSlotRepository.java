package com.parking.repository;

import com.parking.entity.ParkingSlot;
import com.parking.enums.SlotStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ParkingSlotRepository extends JpaRepository<ParkingSlot, Long> {
    List<ParkingSlot> findAllByOrderBySlotNumber();
    Optional<ParkingSlot> findFirstByStatus(SlotStatus status);
    Optional<ParkingSlot> findByReservedBy_IdAndStatus(Long userId, SlotStatus status);
    Optional<ParkingSlot> findBySession_Id(Long sessionId);
    long countByStatus(SlotStatus status);
}
