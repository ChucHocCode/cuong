package com.parking.controller;

import com.parking.dto.response.ApiResponse;
import com.parking.dto.response.DashboardStatsResponse;
import com.parking.dto.response.ParkingSessionResponse;
import com.parking.enums.SessionStatus;
import com.parking.enums.VehicleType;
import com.parking.repository.ParkingSessionRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Thống kê tổng quan")
@SecurityRequirement(name = "bearerAuth")
public class DashboardController {

    private final ParkingSessionRepository sessionRepository;
    private final com.parking.service.ParkingService parkingService;

    @GetMapping("/stats")
    @Operation(summary = "Lấy thống kê tổng quan")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getStats() {
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = LocalDate.now().atTime(23, 59, 59);

        long vehiclesInside = sessionRepository.countByStatus(SessionStatus.IN);
        BigDecimal todayRevenue = sessionRepository.sumRevenueByDateRange(startOfDay, endOfDay);
        long todayEntries = sessionRepository.countEntriesByDateRange(startOfDay, endOfDay);
        long todayExits = sessionRepository.countExitsByDateRange(startOfDay, endOfDay);

        List<Object[]> vehicleTypeData = sessionRepository.countByVehicleTypeAndDateRange(startOfDay, endOfDay);
        Map<String, Long> vehicleBreakdown = new HashMap<>();
        for (Object[] row : vehicleTypeData) {
            vehicleBreakdown.put(row[0].toString(), ((Number) row[1]).longValue());
        }

        DashboardStatsResponse stats = DashboardStatsResponse.builder()
                .totalVehiclesInside(vehiclesInside)
                .todayRevenue(todayRevenue != null ? todayRevenue : BigDecimal.ZERO)
                .todayEntries(todayEntries)
                .todayExits(todayExits)
                .vehicleTypeBreakdown(vehicleBreakdown)
                .build();

        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/recent-sessions")
    @Operation(summary = "Lấy giao dịch gần nhất")
    public ResponseEntity<ApiResponse<List<ParkingSessionResponse>>> getRecentSessions(
            @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(ApiResponse.success(parkingService.getRecentSessions(limit)));
    }
}
