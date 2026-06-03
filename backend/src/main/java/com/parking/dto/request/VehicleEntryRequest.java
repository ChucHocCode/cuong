package com.parking.dto.request;

import com.parking.enums.VehicleType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class VehicleEntryRequest {
    @NotBlank(message = "Biển số xe không được để trống")
    private String licensePlate;

    @NotNull(message = "Loại xe không được để trống")
    private VehicleType vehicleType;

    private String cardCode;
    private String entryImagePath;
    private String ownerName;
    private String phone;
}
