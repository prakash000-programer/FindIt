package com.findit.service;

import com.findit.dto.ClaimRequest;
import com.findit.dto.ClaimResponse;
import com.findit.dto.ClearPendingClaimsResponse;
import com.findit.exception.ApiException;
import com.findit.model.Claim;
import com.findit.model.ClaimStatus;
import com.findit.model.Item;
import com.findit.model.ItemStatus;
import com.findit.model.ReportType;
import com.findit.model.User;
import com.findit.model.UserRole;
import com.findit.repository.ClaimRepository;
import com.findit.repository.ItemRepository;
import java.util.List;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ClaimService {
    private final ClaimRepository claims;
    private final ItemRepository items;
    private final CurrentUserService currentUser;

    public ClaimService(ClaimRepository claims, ItemRepository items, CurrentUserService currentUser) {
        this.claims = claims;
        this.items = items;
        this.currentUser = currentUser;
    }

    @Transactional
    public ClaimResponse submit(ClaimRequest request, String email) {
        User claimant = currentUser.require(email);
        if (claimant.getRole() != UserRole.USER) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only user accounts can submit ownership claims.");
        }
        Item item = items.findById(request.itemId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Item not found."));
        Item lostItem = items.findById(request.lostItemId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Your lost report was not found."));
        if (item.getReportType() != ReportType.FOUND || item.getStatus() != ItemStatus.ACTIVE) {
            throw new ApiException(HttpStatus.CONFLICT, "Only active found items can receive claims.");
        }
        if (lostItem.getReportType() != ReportType.LOST || lostItem.getStatus() != ItemStatus.ACTIVE) {
            throw new ApiException(HttpStatus.CONFLICT, "Claims must reference an active lost report.");
        }
        if (!lostItem.getReporter().getId().equals(claimant.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only link a lost report that you submitted.");
        }
        if (item.getReporter().getId().equals(claimant.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You cannot claim your own found item.");
        }
        if (claims.existsByItemIdAndStatus(item.getId(), ClaimStatus.PENDING)) {
            throw new ApiException(HttpStatus.CONFLICT, "This found item already has a pending claim.");
        }
        Claim claim = claims.save(new Claim(item, lostItem, claimant,
                request.ownershipDescription().trim(), request.privateDetails().trim()));
        return ClaimResponse.from(claim);
    }

    @Transactional(readOnly = true)
    public List<ClaimResponse> mine(String email) {
        User claimant = currentUser.require(email);
        return claims.findByClaimantIdOrderByCreatedAtDesc(claimant.getId()).stream().map(ClaimResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ClaimResponse get(Long id, String email) {
        Claim claim = requireClaim(id);
        User user = currentUser.require(email);
        if (!claim.getClaimant().getId().equals(user.getId()) && user.getRole() != UserRole.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only view your own claims.");
        }
        return ClaimResponse.from(claim);
    }

    @Transactional(readOnly = true)
    public List<ClaimResponse> all() {
        return claims.findAll().stream().map(ClaimResponse::from).toList();
    }

    @Transactional
    public ClaimResponse approve(Long id, String adminEmail) {
        Claim claim = requireClaim(id);
        if (claim.getClaimant().getEmail().equalsIgnoreCase(adminEmail)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You cannot approve your own claim.");
        }
        if (claim.getStatus() != ClaimStatus.PENDING) {
            throw new ApiException(HttpStatus.CONFLICT, "This claim has already been reviewed.");
        }
        Item item = claim.getItem();
        if (item.getReportType() != ReportType.FOUND ||
                (item.getStatus() != ItemStatus.ACTIVE && item.getStatus() != ItemStatus.CLAIMED)) {
            throw new ApiException(HttpStatus.CONFLICT, "The item is no longer available for approval.");
        }
        Item lostItem = claim.getLostItem();
        if (lostItem != null && (lostItem.getReportType() != ReportType.LOST || lostItem.getStatus() != ItemStatus.ACTIVE)) {
            throw new ApiException(HttpStatus.CONFLICT, "The linked lost report is no longer active.");
        }
        claim.decide(ClaimStatus.APPROVED, "Ownership approved.");
        item.setStatus(ItemStatus.RETURNED);
        if (lostItem != null) lostItem.setStatus(ItemStatus.RETURNED);
        return ClaimResponse.from(claim);
    }

    @Transactional
    public ClaimResponse reject(Long id) {
        Claim claim = requireClaim(id);
        if (claim.getStatus() != ClaimStatus.PENDING) {
            throw new ApiException(HttpStatus.CONFLICT, "This claim has already been reviewed.");
        }
        claim.decide(ClaimStatus.REJECTED, "Claim could not be verified.");
        if (claim.getItem().getStatus() == ItemStatus.CLAIMED) {
            claim.getItem().setStatus(ItemStatus.ACTIVE);
        }
        return ClaimResponse.from(claim);
    }

    @Transactional
    public ClearPendingClaimsResponse clearPending() {
        List<Claim> pending = claims.findByStatus(ClaimStatus.PENDING);
        Map<Long, Item> lostReports = new LinkedHashMap<>();
        Map<Long, Item> foundReports = new LinkedHashMap<>();
        for (Claim claim : pending) {
            Item lostItem = claim.getLostItem();
            if (lostItem != null && lostItem.getReportType() == ReportType.LOST) {
                lostReports.put(lostItem.getId(), lostItem);
            }
            Item foundItem = claim.getItem();
            if (foundItem.getReportType() == ReportType.FOUND) {
                foundReports.put(foundItem.getId(), foundItem);
            }
        }

        claims.deleteAll(pending);
        lostReports.values().forEach(item -> item.setStatus(ItemStatus.REMOVED));
        foundReports.values().stream()
                .filter(item -> item.getStatus() == ItemStatus.CLAIMED)
                .forEach(item -> item.setStatus(ItemStatus.ACTIVE));

        return new ClearPendingClaimsResponse(pending.size(), lostReports.size());
    }

    private Claim requireClaim(Long id) {
        return claims.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Claim not found."));
    }
}
