package com.parking.controller;

import com.parking.dto.request.CreateUserRequest;
import com.parking.dto.request.UpdateUserRequest;
import com.parking.dto.response.ApiResponse;
import com.parking.dto.response.UserResponse;
import com.parking.service.UserService;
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
@RequestMapping("/api/users")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "User Management", description = "Quản lý nhân viên")
@SecurityRequirement(name = "bearerAuth")
public class UserController {

    private final UserService userService;

    @GetMapping
    @Operation(summary = "Lấy danh sách nhân viên")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.success(userService.getAllUsers()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Lấy thông tin nhân viên theo ID")
    public ResponseEntity<ApiResponse<UserResponse>> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(userService.getUserById(id)));
    }

    @PostMapping
    @Operation(summary = "Tạo tài khoản nhân viên mới")
    public ResponseEntity<ApiResponse<UserResponse>> createUser(
            @Valid @RequestBody CreateUserRequest request,
            HttpServletRequest httpRequest) {
        UserResponse user = userService.createUser(request, httpRequest.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.success("Tạo tài khoản thành công", user));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Cập nhật thông tin nhân viên")
    public ResponseEntity<ApiResponse<UserResponse>> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRequest request,
            HttpServletRequest httpRequest) {
        UserResponse user = userService.updateUser(id, request, httpRequest.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.success("Cập nhật thành công", user));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Vô hiệu hóa tài khoản nhân viên")
    public ResponseEntity<ApiResponse<Void>> deleteUser(
            @PathVariable Long id,
            HttpServletRequest httpRequest) {
        userService.deleteUser(id, httpRequest.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.success("Vô hiệu hóa tài khoản thành công", null));
    }
}
