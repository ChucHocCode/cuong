package com.parking.controller;

import com.parking.dto.request.VehicleEntryRequest;
import com.parking.dto.request.VehicleExitRequest;
import com.parking.dto.response.ApiResponse;
import com.parking.dto.response.AvailabilityResponse;
import com.parking.dto.response.ParkingSessionResponse;
import com.parking.enums.SessionStatus;
import com.parking.service.ParkingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/parking")
@RequiredArgsConstructor
@Tag(name = "Parking Operations", description = "Vận hành bãi xe")
@SecurityRequirement(name = "bearerAuth")
public class ParkingController {

    private final ParkingService parkingService;

    @PostMapping("/entry")
    @Operation(summary = "Xử lý xe vào bãi")
    public ResponseEntity<ApiResponse<ParkingSessionResponse>> vehicleEntry(
            @Valid @RequestBody VehicleEntryRequest request,
            HttpServletRequest httpRequest) {
        ParkingSessionResponse session = parkingService.processEntry(request, httpRequest.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.success("Xe vào bãi thành công", session));
    }

    @PostMapping("/exit")
    @Operation(summary = "Xử lý xe ra bãi")
    public ResponseEntity<ApiResponse<ParkingSessionResponse>> vehicleExit(
            @Valid @RequestBody VehicleExitRequest request,
            HttpServletRequest httpRequest) {
        ParkingSessionResponse session = parkingService.processExit(request, httpRequest.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.success("Xe ra bãi thành công", session));
    }

    @GetMapping("/sessions")
    @Operation(summary = "Lấy danh sách phiên đỗ xe")
    public ResponseEntity<ApiResponse<Page<ParkingSessionResponse>>> getSessions(
            @RequestParam(required = false) SessionStatus status,
            @RequestParam(required = false) String licensePlate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Page<ParkingSessionResponse> sessions = parkingService.getSessions(
                status, licensePlate, startDate, endDate, page, size);
        return ResponseEntity.ok(ApiResponse.success(sessions));
    }

    @GetMapping("/sessions/{id}")
    @Operation(summary = "Lấy chi tiết phiên đỗ xe")
    public ResponseEntity<ApiResponse<ParkingSessionResponse>> getSessionById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(parkingService.getSessionById(id)));
    }

    @GetMapping("/sessions/recent")
    @Operation(summary = "Lấy các giao dịch gần nhất")
    public ResponseEntity<ApiResponse<List<ParkingSessionResponse>>> getRecentSessions(
            @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(ApiResponse.success(parkingService.getRecentSessions(limit)));
    }

    @GetMapping("/availability")
    @Operation(summary = "Xem tình trạng chỗ đỗ xe (dành cho khách hàng)")
    public ResponseEntity<ApiResponse<AvailabilityResponse>> getAvailability() {
        return ResponseEntity.ok(ApiResponse.success(parkingService.getAvailability()));
    }
}
