package com.parking.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class PricingRequest {
    @NotNull(message = "Giá ban ngày không được để trống")
    @Positive(message = "Giá phải lớn hơn 0")
    private BigDecimal ratePerHourDay;

    @NotNull(message = "Giá ban đêm không được để trống")
    @Positive(message = "Giá phải lớn hơn 0")
    private BigDecimal ratePerHourNight;

    private String description;
}
