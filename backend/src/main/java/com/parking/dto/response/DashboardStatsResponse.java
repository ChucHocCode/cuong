package com.parking.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.Map;

@Data
@Builder
public class DashboardStatsResponse {
    private long totalVehiclesInside;
    private BigDecimal todayRevenue;
    private long todayEntries;
    private long todayExits;
    private Map<String, Long> vehicleTypeBreakdown;
}
