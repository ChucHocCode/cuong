package com.parking.dto.response;

import com.parking.enums.Role;
import com.parking.enums.VehicleType;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AuthResponse {
    private String token;
    private String tokenType;
    private Long userId;
    private String username;
    private String fullName;
    private Role role;
    private String email;
    private VehicleType vehicleType;
    private String vehicleBrand;
    private String licensePlate;
    private Long parkingSlotId;
    private String parkingSlotNumber;
}
