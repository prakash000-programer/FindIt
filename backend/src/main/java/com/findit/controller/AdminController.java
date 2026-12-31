package com.findit.controller;

import com.findit.dto.AdminDashboardResponse;
import com.findit.dto.ClaimResponse;
import com.findit.dto.ClearPendingClaimsResponse;
import com.findit.dto.ItemResponse;
import com.findit.dto.UserResponse;
import com.findit.service.AdminService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard")
    public AdminDashboardResponse dashboard() {
        return adminService.dashboard();
    }

    @GetMapping("/items")
    public List<ItemResponse> items() {
        return adminService.items();
    }

    @GetMapping("/users")
    public List<UserResponse> users() {
        return adminService.users();
    }

    @GetMapping("/claims")
    public List<ClaimResponse> claims() {
        return adminService.claims();
    }

    @DeleteMapping("/claims/pending")
    public ClearPendingClaimsResponse clearPendingClaims() {
        return adminService.clearPendingClaims();
    }

    @PutMapping("/claims/{id}/approve")
    public ClaimResponse approve(@PathVariable Long id, Authentication authentication) {
        return adminService.approve(id, authentication.getName());
    }

    @PutMapping("/claims/{id}/reject")
    public ClaimResponse reject(@PathVariable Long id) {
        return adminService.reject(id);
    }
}
