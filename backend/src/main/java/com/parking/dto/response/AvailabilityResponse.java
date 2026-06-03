package com.parking.dto.response;

import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AvailabilityResponse {
    private int carTotal;
    private int carAvailable;
    private int motoTotal;
    private int motoAvailable;
    private List<ParkingSlotResponse> slots;
    private List<PricingResponse> pricing;
}
