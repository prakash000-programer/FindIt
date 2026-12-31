package com.findit.repository;

import com.findit.model.Claim;
import com.findit.model.ClaimStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClaimRepository extends JpaRepository<Claim, Long> {
    List<Claim> findByClaimantIdOrderByCreatedAtDesc(Long claimantId);
    boolean existsByItemId(Long itemId);
    boolean existsByLostItemId(Long lostItemId);
    boolean existsByItemIdAndStatus(Long itemId, ClaimStatus status);
    boolean existsByItemIdAndClaimantIdAndStatus(Long itemId, Long claimantId, ClaimStatus status);
    List<Claim> findByStatus(ClaimStatus status);
    long countByStatus(ClaimStatus status);
    long countByStatusAndItemReportType(ClaimStatus status, com.findit.model.ReportType reportType);
}
