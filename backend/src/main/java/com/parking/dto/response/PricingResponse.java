package com.parking.dto.response;

import com.parking.enums.VehicleType;
import lombok.*;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PricingResponse {
    private Long id;
    private VehicleType vehicleType;
    private BigDecimal ratePerHourDay;
    private BigDecimal ratePerHourNight;
    private String description;
}
