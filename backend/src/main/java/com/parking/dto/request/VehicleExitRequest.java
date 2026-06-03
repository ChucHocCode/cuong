package com.parking.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class VehicleExitRequest {
    @NotNull(message = "Mã phiên đỗ xe không được để trống")
    private Long sessionId;

    private String exitImagePath;
}
