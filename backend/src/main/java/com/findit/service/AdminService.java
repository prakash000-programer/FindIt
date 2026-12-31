package com.findit.service;

import com.findit.dto.AdminDashboardResponse;
import com.findit.dto.ClaimResponse;
import com.findit.dto.ClearPendingClaimsResponse;
import com.findit.dto.ItemResponse;
import com.findit.dto.UserResponse;
import com.findit.model.ClaimStatus;
import com.findit.model.ItemStatus;
import com.findit.model.ReportType;
import com.findit.model.User;
import com.findit.model.UserRole;
import com.findit.repository.ClaimRepository;
import com.findit.repository.ItemRepository;
import com.findit.repository.UserRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminService {
    private final UserRepository users;
    private final ItemRepository items;
    private final ClaimRepository claims;
    private final ClaimService claimService;

    public AdminService(UserRepository users, ItemRepository items, ClaimRepository claims, ClaimService claimService) {
        this.users = users;
        this.items = items;
        this.claims = claims;
        this.claimService = claimService;
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse dashboard() {
        return new AdminDashboardResponse(
                users.count(),
                items.count(),
                items.countByReportType(ReportType.LOST),
                items.countByReportType(ReportType.FOUND),
                claims.countByStatus(ClaimStatus.PENDING),
                items.countByStatus(ItemStatus.RETURNED));
    }

    @Transactional(readOnly = true)
    public List<ItemResponse> items() {
        return items.findAllByOrderByCreatedAtDesc().stream().map(ItemResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<UserResponse> users() {
        return users.findAll().stream().map(UserResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<ClaimResponse> claims() {
        return claimService.all();
    }

    public ClaimResponse approve(Long id, String adminEmail) {
        return claimService.approve(id, adminEmail);
    }

    public ClaimResponse reject(Long id) {
        return claimService.reject(id);
    }

    public ClearPendingClaimsResponse clearPendingClaims() {
        return claimService.clearPending();
    }
}
