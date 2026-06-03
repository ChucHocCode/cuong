package com.parking.service;

import com.parking.dto.request.VehicleEntryRequest;
import com.parking.dto.request.VehicleExitRequest;
import com.parking.dto.response.AvailabilityResponse;
import com.parking.dto.response.ParkingSessionResponse;
import com.parking.dto.response.ParkingSlotResponse;
import com.parking.dto.response.PricingResponse;
import com.parking.entity.*;
import com.parking.enums.*;
import com.parking.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ParkingService {

    private static final int MOTO_CAPACITY = 100;

    private final ParkingSessionRepository sessionRepository;
    private final VehicleRepository vehicleRepository;
    private final CardRepository cardRepository;
    private final PricingRepository pricingRepository;
    private final UserRepository userRepository;
    private final ParkingSlotRepository slotRepository;
    private final AuditLogService auditLogService;

    @Transactional
    public ParkingSessionResponse processEntry(VehicleEntryRequest request, String ipAddress) {
        sessionRepository.findByVehicle_LicensePlateAndStatus(
                request.getLicensePlate(), SessionStatus.IN)
                .ifPresent(s -> {
                    throw new RuntimeException("Xe " + request.getLicensePlate() + " đang ở trong bãi");
                });

        // Kiểm tra sức chứa
        if (request.getVehicleType() == VehicleType.CAR) {
            long available = slotRepository.countByStatus(SlotStatus.AVAILABLE);
            if (available == 0) throw new RuntimeException("Bãi đỗ xe ô tô đã đầy (30/30 chỗ)");
        } else {
            long motoInside = sessionRepository.countByStatusAndVehicle_VehicleType(SessionStatus.IN, VehicleType.MOTORBIKE);
            if (motoInside >= MOTO_CAPACITY)
                throw new RuntimeException("Bãi đỗ xe máy đã đầy (100/100 chỗ)");
        }

        Vehicle vehicle = vehicleRepository.findByLicensePlate(request.getLicensePlate())
                .orElseGet(() -> vehicleRepository.save(Vehicle.builder()
                        .licensePlate(request.getLicensePlate().toUpperCase().trim())
                        .vehicleType(request.getVehicleType())
                        .ownerName(request.getOwnerName())
                        .phone(request.getPhone())
                        .build()));

        Card card = null;
        if (request.getCardCode() != null && !request.getCardCode().isBlank()) {
            card = cardRepository.findByCardCodeAndStatus(request.getCardCode(), CardStatus.ACTIVE)
                    .orElseThrow(() -> new RuntimeException("Thẻ không hợp lệ hoặc đã bị khóa: " + request.getCardCode()));
        }

        User staff = getCurrentUser();

        ParkingSession session = ParkingSession.builder()
                .vehicle(vehicle)
                .card(card)
                .entryTime(LocalDateTime.now())
                .entryImagePath(request.getEntryImagePath())
                .status(SessionStatus.IN)
                .staffEntry(staff)
                .build();

        ParkingSession saved = sessionRepository.save(session);

        // Gán slot cho ô tô, ưu tiên slot đã được khách đăng ký trước đó
        if (request.getVehicleType() == VehicleType.CAR) {
            ParkingSlot slot = resolveCarSlot(vehicle);
            slot.setStatus(SlotStatus.OCCUPIED);
            slot.setSession(saved);
            slotRepository.save(slot);
        }

        auditLogService.log("VEHICLE_ENTRY", "Xe vào: " + request.getLicensePlate(), ipAddress);
        return toResponse(saved);
    }

    @Transactional
    public ParkingSessionResponse processExit(VehicleExitRequest request, String ipAddress) {
        ParkingSession session = sessionRepository.findById(request.getSessionId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy phiên đỗ xe ID: " + request.getSessionId()));

        if (session.getStatus() == SessionStatus.OUT) {
            throw new RuntimeException("Xe đã ra khỏi bãi");
        }

        LocalDateTime exitTime = LocalDateTime.now();
        BigDecimal fee = calculateFee(session.getEntryTime(), exitTime, session.getVehicle().getVehicleType());

        User staff = getCurrentUser();

        session.setExitTime(exitTime);
        session.setExitImagePath(request.getExitImagePath());
        session.setTotalFee(fee);
        session.setStatus(SessionStatus.OUT);
        session.setStaffExit(staff);

        ParkingSession saved = sessionRepository.save(session);

        // Giải phóng slot ô tô
        if (session.getVehicle().getVehicleType() == VehicleType.CAR) {
            slotRepository.findBySession_Id(saved.getId()).ifPresent(slot -> {
                slot.setStatus(slot.getReservedBy() != null ? SlotStatus.RESERVED : SlotStatus.AVAILABLE);
                slot.setSession(null);
                slotRepository.save(slot);
            });
        }

        auditLogService.log("VEHICLE_EXIT",
                String.format("Xe ra: %s, phí: %s VNĐ",
                        session.getVehicle().getLicensePlate(), fee),
                ipAddress);
        return toResponse(saved);
    }

    /**
     * Tính phí theo giờ ban ngày (6h-22h) và ban đêm (22h-6h).
     * Tính từng khoảng thời gian riêng lẻ, tối thiểu 1 giờ.
     */
    BigDecimal calculateFee(LocalDateTime entryTime, LocalDateTime exitTime, VehicleType vehicleType) {
        Pricing pricing = pricingRepository.findByVehicleType(vehicleType)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bảng giá cho loại xe: " + vehicleType));

        long totalMinutes = ChronoUnit.MINUTES.between(entryTime, exitTime);
        if (totalMinutes < 60) totalMinutes = 60; // tối thiểu 1 giờ

        double dayMinutes = 0;
        double nightMinutes = 0;

        LocalDateTime current = entryTime;
        LocalDateTime end = entryTime.plusMinutes(totalMinutes);

        while (current.isBefore(end)) {
            LocalDateTime next = current.plusMinutes(1);
            int hour = current.getHour();
            if (hour >= 6 && hour < 22) {
                dayMinutes++;
            } else {
                nightMinutes++;
            }
            current = next;
        }

        BigDecimal dayFee = pricing.getRatePerHourDay()
                .multiply(BigDecimal.valueOf(dayMinutes / 60.0));
        BigDecimal nightFee = pricing.getRatePerHourNight()
                .multiply(BigDecimal.valueOf(nightMinutes / 60.0));

        // Làm tròn lên đến nghìn đồng
        return dayFee.add(nightFee).setScale(0, java.math.RoundingMode.CEILING);
    }

    @Transactional(readOnly = true)
    public Page<ParkingSessionResponse> getSessions(SessionStatus status, String licensePlate,
                                                     LocalDateTime startDate, LocalDateTime endDate,
                                                     int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("entryTime").descending());
        return sessionRepository.findWithFilters(status, licensePlate, startDate, endDate, pageable)
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public ParkingSessionResponse getSessionById(Long id) {
        ParkingSession session = sessionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy phiên đỗ xe ID: " + id));
        return toResponse(session);
    }

    @Transactional(readOnly = true)
    public List<ParkingSessionResponse> getRecentSessions(int limit) {
        Pageable pageable = PageRequest.of(0, limit);
        return sessionRepository.findTopRecent(pageable).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public AvailabilityResponse getAvailability() {
        List<ParkingSlot> slots = slotRepository.findAllByOrderBySlotNumber();
        long motoInside = sessionRepository.countByStatusAndVehicle_VehicleType(SessionStatus.IN, VehicleType.MOTORBIKE);
        long carAvailable = slots.stream().filter(s -> s.getStatus() == SlotStatus.AVAILABLE).count();

        List<ParkingSlotResponse> slotResponses = slots.stream().map(s -> ParkingSlotResponse.builder()
                .id(s.getId())
                .slotNumber(s.getSlotNumber())
                .status(s.getStatus().name())
                .licensePlate(s.getSession() != null ? s.getSession().getVehicle().getLicensePlate() : null)
                .build()).collect(Collectors.toList());

        List<PricingResponse> pricing = pricingRepository.findAll().stream().map(p -> PricingResponse.builder()
                .id(p.getId())
                .vehicleType(p.getVehicleType())
                .ratePerHourDay(p.getRatePerHourDay())
                .ratePerHourNight(p.getRatePerHourNight())
                .description(p.getDescription())
                .build()).collect(Collectors.toList());

        return AvailabilityResponse.builder()
                .carTotal(30)
                .carAvailable((int) carAvailable)
                .motoTotal(MOTO_CAPACITY)
                .motoAvailable((int) (MOTO_CAPACITY - motoInside))
                .slots(slotResponses)
                .pricing(pricing)
                .build();
    }

    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username).orElse(null);
    }

    private ParkingSlot resolveCarSlot(Vehicle vehicle) {
        if (vehicle.getUser() != null) {
            ParkingSlot reservedSlot = slotRepository.findByReservedBy_IdAndStatus(vehicle.getUser().getId(), SlotStatus.RESERVED)
                    .orElse(null);
            if (reservedSlot != null) {
                return reservedSlot;
            }

            reservedSlot = slotRepository.findByReservedBy_IdAndStatus(vehicle.getUser().getId(), SlotStatus.AVAILABLE)
                    .orElse(null);
            if (reservedSlot != null) {
                return reservedSlot;
            }
        }

        return slotRepository.findFirstByStatus(SlotStatus.AVAILABLE)
                .orElseThrow(() -> new RuntimeException("Không còn chỗ trống cho ô tô"));
    }

    private ParkingSessionResponse toResponse(ParkingSession session) {
        long durationMinutes = 0;
        if (session.getExitTime() != null) {
            durationMinutes = ChronoUnit.MINUTES.between(session.getEntryTime(), session.getExitTime());
        } else {
            durationMinutes = ChronoUnit.MINUTES.between(session.getEntryTime(), LocalDateTime.now());
        }

        return ParkingSessionResponse.builder()
                .id(session.getId())
                .licensePlate(session.getVehicle().getLicensePlate())
                .vehicleType(session.getVehicle().getVehicleType())
                .ownerName(session.getVehicle().getOwnerName())
                .cardCode(session.getCard() != null ? session.getCard().getCardCode() : null)
                .entryTime(session.getEntryTime())
                .exitTime(session.getExitTime())
                .entryImagePath(session.getEntryImagePath())
                .exitImagePath(session.getExitImagePath())
                .totalFee(session.getTotalFee())
                .status(session.getStatus())
                .staffEntryName(session.getStaffEntry() != null ? session.getStaffEntry().getFullName() : null)
                .staffExitName(session.getStaffExit() != null ? session.getStaffExit().getFullName() : null)
                .durationMinutes(durationMinutes)
                .build();
    }
}
