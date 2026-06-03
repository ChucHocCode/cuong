package com.parking.dto.response;

import com.parking.enums.Role;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class UserResponse {
    private Long id;
    private String username;
    private String fullName;
    private Role role;
    private String email;
    private String phone;
    private boolean active;
    private LocalDateTime createdAt;
}
