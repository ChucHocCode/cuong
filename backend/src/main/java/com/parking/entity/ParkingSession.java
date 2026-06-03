package com.parking.entity;

import com.parking.enums.SessionStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "parking_sessions")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ParkingSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "card_id")
    private Card card;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicle_id", nullable = false)
    private Vehicle vehicle;

    @Column(name = "entry_time", nullable = false)
    @Builder.Default
    private LocalDateTime entryTime = LocalDateTime.now();

    @Column(name = "exit_time")
    private LocalDateTime exitTime;

    @Column(name = "entry_image_path", length = 500)
    private String entryImagePath;

    @Column(name = "exit_image_path", length = 500)
    private String exitImagePath;

    @Column(name = "total_fee", precision = 10, scale = 0)
    private BigDecimal totalFee;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private SessionStatus status = SessionStatus.IN;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "staff_entry_id")
    private User staffEntry;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "staff_exit_id")
    private User staffExit;
}
