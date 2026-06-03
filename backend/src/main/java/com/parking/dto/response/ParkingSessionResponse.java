package com.parking.dto.response;

import com.parking.enums.SessionStatus;
import com.parking.enums.VehicleType;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class ParkingSessionResponse {
    private Long id;
    private String licensePlate;
    private VehicleType vehicleType;
    private String ownerName;
    private String cardCode;
    private LocalDateTime entryTime;
    private LocalDateTime exitTime;
    private String entryImagePath;
    private String exitImagePath;
    private BigDecimal totalFee;
    private SessionStatus status;
    private String staffEntryName;
    private String staffExitName;
    private Long durationMinutes;
}
