package com.parking.repository;

import com.parking.entity.Vehicle;
import com.parking.enums.VehicleType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    Optional<Vehicle> findByLicensePlate(String licensePlate);
    Optional<Vehicle> findFirstByUser_IdOrderByCreatedAtDesc(Long userId);
    boolean existsByLicensePlate(String licensePlate);
    List<Vehicle> findByVehicleType(VehicleType vehicleType);
    List<Vehicle> findByLicensePlateContainingIgnoreCase(String keyword);
}
