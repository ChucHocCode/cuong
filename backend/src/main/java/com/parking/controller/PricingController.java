package com.parking.controller;

import com.parking.dto.request.PricingRequest;
import com.parking.dto.response.ApiResponse;
import com.parking.entity.Pricing;
import com.parking.service.PricingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pricing")
@RequiredArgsConstructor
@Tag(name = "Pricing", description = "Quản lý bảng giá")
@SecurityRequirement(name = "bearerAuth")
public class PricingController {

    private final PricingService pricingService;

    @GetMapping
    @Operation(summary = "Lấy bảng giá")
    public ResponseEntity<ApiResponse<List<Pricing>>> getAllPricing() {
        return ResponseEntity.ok(ApiResponse.success(pricingService.getAllPricing()));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Cập nhật bảng giá")
    public ResponseEntity<ApiResponse<Pricing>> updatePricing(
            @PathVariable Long id,
            @Valid @RequestBody PricingRequest request,
            HttpServletRequest httpRequest) {
        Pricing pricing = pricingService.updatePricing(id, request, httpRequest.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.success("Cập nhật bảng giá thành công", pricing));
    }
}
