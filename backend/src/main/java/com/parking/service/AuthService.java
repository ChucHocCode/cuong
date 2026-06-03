package com.parking.service;

import com.parking.dto.request.LoginRequest;
import com.parking.dto.request.RegisterRequest;
import com.parking.dto.response.AuthResponse;
import com.parking.entity.User;
import com.parking.entity.Vehicle;
import com.parking.enums.Role;
import com.parking.enums.SlotStatus;
import com.parking.enums.VehicleType;
import com.parking.repository.ParkingSlotRepository;
import com.parking.repository.VehicleRepository;
import com.parking.repository.UserRepository;
import com.parking.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.parking.entity.ParkingSlot;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
        private final VehicleRepository vehicleRepository;
        private final ParkingSlotRepository slotRepository;
    private final JwtUtils jwtUtils;
    private final UserDetailsService userDetailsService;
    private final AuditLogService auditLogService;
    private final PasswordEncoder passwordEncoder;

    public AuthResponse login(LoginRequest request, String ipAddress) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String token = jwtUtils.generateToken(userDetails);

        User user = userRepository.findByUsernameAndActiveTrue(request.getUsername())
                .orElseThrow(() -> new BadCredentialsException("Tài khoản không tồn tại"));

        auditLogService.log("LOGIN", "Đăng nhập thành công từ IP: " + ipAddress, ipAddress);

                return buildAuthResponse(token, user);
    }

        @Transactional
    public AuthResponse register(RegisterRequest request, String ipAddress) {
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new RuntimeException("Tên đăng nhập đã tồn tại");
        }

                validateCustomerRegistration(request);

                String normalizedLicensePlate = request.getLicensePlate().trim().toUpperCase();
                if (vehicleRepository.existsByLicensePlate(normalizedLicensePlate)) {
                        throw new RuntimeException("Biển số xe đã tồn tại");
                }

                User user = userRepository.save(User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .role(Role.CUSTOMER)
                .active(true)
                                .build());

                ParkingSlot reservedSlot = null;
                if (request.getVehicleType() == VehicleType.CAR) {
                        reservedSlot = slotRepository.findById(request.getParkingSlotId())
                                        .orElseThrow(() -> new RuntimeException("Không tìm thấy chỗ đỗ xe đã chọn"));
                        if (reservedSlot.getStatus() != SlotStatus.AVAILABLE) {
                                throw new RuntimeException("Chỗ đỗ xe đã được chọn hoặc đang có xe");
                        }
                        reservedSlot.setStatus(SlotStatus.RESERVED);
                        reservedSlot.setReservedBy(user);
                        slotRepository.save(reservedSlot);
                }

                vehicleRepository.save(Vehicle.builder()
                                .licensePlate(normalizedLicensePlate)
                                .vehicleType(request.getVehicleType())
                                .brand(request.getVehicleBrand())
                                .ownerName(request.getFullName())
                                .phone(request.getPhone())
                                .user(user)
                                .build());

        auditLogService.log("REGISTER", "Khách hàng đăng ký: " + request.getUsername(), ipAddress);

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getUsername());
        String token = jwtUtils.generateToken(userDetails);

                return buildAuthResponse(token, user);
        }

        private void validateCustomerRegistration(RegisterRequest request) {
                if (request.getVehicleType() == null) {
                        throw new RuntimeException("Loại xe không được để trống");
                }

                if (request.getVehicleType() == VehicleType.CAR) {
                        if (request.getVehicleBrand() == null || request.getVehicleBrand().isBlank()) {
                                throw new RuntimeException("Hãng xe không được để trống");
                        }
                        if (request.getParkingSlotId() == null) {
                                throw new RuntimeException("Vui lòng chọn chỗ đỗ xe cho ô tô");
                        }
                }

                if (request.getVehicleType() == VehicleType.MOTORBIKE) {
                        if (request.getVehicleBrand() != null && !request.getVehicleBrand().isBlank()) {
                                throw new RuntimeException("Xe máy không cần nhập hãng xe");
                        }
                        if (request.getParkingSlotId() != null) {
                                throw new RuntimeException("Xe máy không cần chọn chỗ đỗ xe");
                        }
                }
        }

        private AuthResponse buildAuthResponse(String token, User user) {
                Vehicle vehicle = vehicleRepository.findFirstByUser_IdOrderByCreatedAtDesc(user.getId()).orElse(null);
                ParkingSlot reservedSlot = slotRepository.findByReservedBy_IdAndStatus(user.getId(), SlotStatus.RESERVED)
                                .orElse(null);

                return AuthResponse.builder()
                                .token(token)
                                .tokenType("Bearer")
                                .userId(user.getId())
                                .username(user.getUsername())
                                .fullName(user.getFullName())
                                .role(user.getRole())
                                .email(user.getEmail())
                                .vehicleType(vehicle != null ? vehicle.getVehicleType() : null)
                                .vehicleBrand(vehicle != null ? vehicle.getBrand() : null)
                                .licensePlate(vehicle != null ? vehicle.getLicensePlate() : null)
                                .parkingSlotId(reservedSlot != null ? reservedSlot.getId() : null)
                                .parkingSlotNumber(reservedSlot != null ? reservedSlot.getSlotNumber() : null)
                                .build();
    }
}
