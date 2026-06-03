package com.parking.dto.request;

import com.parking.enums.VehicleType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank(message = "Tên đăng nhập không được để trống")
    @Size(min = 3, max = 50, message = "Tên đăng nhập 3-50 ký tự")
    private String username;

    @NotBlank(message = "Mật khẩu không được để trống")
    @Size(min = 6, message = "Mật khẩu tối thiểu 6 ký tự")
    private String password;

    @NotBlank(message = "Họ tên không được để trống")
    private String fullName;

    private String vehicleBrand;

    @NotBlank(message = "Biển số xe không được để trống")
    private String licensePlate;

    private Long parkingSlotId;

    @NotNull(message = "Loại xe không được để trống")
    private VehicleType vehicleType;

    private String email;
    private String phone;
}
