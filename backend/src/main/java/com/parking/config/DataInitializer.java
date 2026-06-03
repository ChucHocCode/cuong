package com.parking.config;

import com.parking.entity.ParkingSlot;
import com.parking.entity.Pricing;
import com.parking.entity.User;
import com.parking.enums.Role;
import com.parking.enums.SlotStatus;
import com.parking.enums.VehicleType;
import com.parking.repository.ParkingSlotRepository;
import com.parking.repository.PricingRepository;
import com.parking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PricingRepository pricingRepository;
    private final ParkingSlotRepository parkingSlotRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) {
        ensureUserRoleColumnSupportsCustomer();
        ensureParkingSlotStatusSupportsReserved();
        createDefaultUsers();
        createDefaultParkingSlots();
        createDefaultPricing();
    }

    private void ensureUserRoleColumnSupportsCustomer() {
        jdbcTemplate.execute("ALTER TABLE users MODIFY role ENUM('ADMIN','STAFF','CUSTOMER') NOT NULL DEFAULT 'STAFF'");
    }

    private void ensureParkingSlotStatusSupportsReserved() {
        jdbcTemplate.execute("ALTER TABLE parking_slots MODIFY status ENUM('AVAILABLE','RESERVED','OCCUPIED') NOT NULL DEFAULT 'AVAILABLE'");
    }

    private void createDefaultUsers() {
        if (!userRepository.existsByUsername("admin")) {
            userRepository.save(User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("Admin@123"))
                    .role(Role.ADMIN)
                    .fullName("Quản Trị Viên")
                    .email("admin@parking.vn")
                    .phone("0901234567")
                    .active(true)
                    .build());
            log.info("Created default admin user");
        } else {
            User admin = userRepository.findByUsername("admin").get();
            admin.setPassword(passwordEncoder.encode("Admin@123"));
            admin.setRole(Role.ADMIN);
            admin.setActive(true);
            userRepository.save(admin);
            log.info("Reset admin password");
        }

        if (!userRepository.existsByUsername("nhanvien1")) {
            userRepository.save(User.builder()
                    .username("nhanvien1")
                    .password(passwordEncoder.encode("Staff@123"))
                    .role(Role.STAFF)
                    .fullName("Nguyễn Văn An")
                    .email("an.nv@parking.vn")
                    .phone("0912345678")
                    .active(true)
                    .build());
        } else {
            User u = userRepository.findByUsername("nhanvien1").get();
            u.setPassword(passwordEncoder.encode("Staff@123"));
            u.setRole(Role.STAFF);
            u.setActive(true);
            userRepository.save(u);
        }

        if (!userRepository.existsByUsername("nhanvien2")) {
            userRepository.save(User.builder()
                    .username("nhanvien2")
                    .password(passwordEncoder.encode("Staff@123"))
                    .role(Role.STAFF)
                    .fullName("Trần Thị Bình")
                    .email("binh.tt@parking.vn")
                    .phone("0923456789")
                    .active(true)
                    .build());
        } else {
            User u = userRepository.findByUsername("nhanvien2").get();
            u.setPassword(passwordEncoder.encode("Staff@123"));
            u.setRole(Role.STAFF);
            u.setActive(true);
            userRepository.save(u);
        }
    }

    private void createDefaultPricing() {
        if (pricingRepository.findByVehicleType(VehicleType.CAR).isEmpty()) {
            pricingRepository.save(Pricing.builder()
                    .vehicleType(VehicleType.CAR)
                    .ratePerHourDay(new BigDecimal("5000"))
                    .ratePerHourNight(new BigDecimal("7000"))
                    .description("Giá ô tô: ban ngày 5.000đ/giờ, ban đêm 7.000đ/giờ")
                    .build());
        }
        if (pricingRepository.findByVehicleType(VehicleType.MOTORBIKE).isEmpty()) {
            pricingRepository.save(Pricing.builder()
                    .vehicleType(VehicleType.MOTORBIKE)
                    .ratePerHourDay(new BigDecimal("2000"))
                    .ratePerHourNight(new BigDecimal("3000"))
                    .description("Giá xe máy: ban ngày 2.000đ/giờ, ban đêm 3.000đ/giờ")
                    .build());
        }
    }

    private void createDefaultParkingSlots() {
        if (parkingSlotRepository.count() > 0) {
            return;
        }

        String[] rows = {"A", "B", "C", "D", "E"};
        for (String row : rows) {
            for (int col = 1; col <= 6; col++) {
                String slotNumber = String.format("%s-%02d", row, col);
                parkingSlotRepository.save(ParkingSlot.builder()
                        .slotNumber(slotNumber)
                        .status(SlotStatus.AVAILABLE)
                        .build());
            }
        }
        log.info("Created default parking slots");
    }
}
