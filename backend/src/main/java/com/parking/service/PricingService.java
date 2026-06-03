package com.parking.service;

import com.parking.dto.request.PricingRequest;
import com.parking.entity.Pricing;
import com.parking.entity.User;
import com.parking.repository.PricingRepository;
import com.parking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PricingService {

    private final PricingRepository pricingRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<Pricing> getAllPricing() {
        return pricingRepository.findAll();
    }

    @Transactional
    public Pricing updatePricing(Long id, PricingRequest request, String ipAddress) {
        Pricing pricing = pricingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bảng giá ID: " + id));

        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User updater = userRepository.findByUsername(username).orElse(null);

        pricing.setRatePerHourDay(request.getRatePerHourDay());
        pricing.setRatePerHourNight(request.getRatePerHourNight());
        pricing.setDescription(request.getDescription());
        pricing.setUpdatedBy(updater);

        Pricing saved = pricingRepository.save(pricing);
        auditLogService.log("UPDATE_PRICING",
                String.format("Cập nhật giá %s: ngày=%s, đêm=%s",
                        pricing.getVehicleType(),
                        request.getRatePerHourDay(),
                        request.getRatePerHourNight()),
                ipAddress);
        return saved;
    }
}
