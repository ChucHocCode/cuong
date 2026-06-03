package com.parking.repository;

import com.parking.entity.Pricing;
import com.parking.enums.VehicleType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PricingRepository extends JpaRepository<Pricing, Long> {
    Optional<Pricing> findByVehicleType(VehicleType vehicleType);
}
