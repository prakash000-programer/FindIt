package com.findit.dto;

import com.findit.model.Claim;

public record ClaimResponse(Long id, Long itemId, String itemTitle, String itemDescription, String itemCategory,
                            String itemLocation, String itemReportType, String itemStatus, Long reporterId,
                            String reporterName, String reporterEmail, Long lostItemId, String lostItemTitle,
                            String lostItemDescription, String lostItemCategory, String lostItemLocation,
                            String lostItemStatus, Long lostReporterId, String lostReporterName,
                            String lostReporterEmail, Long claimantId, String claimantName, String claimantEmail,
                            String ownershipDescription, String privateDetails,
                            String status, String createdAt, String adminComment) {
    public static ClaimResponse from(Claim claim) {
        var item = claim.getItem();
        var reporter = item.getReporter();
        var lostItem = claim.getLostItem();
        var lostReporter = lostItem == null ? null : lostItem.getReporter();
        var claimant = claim.getClaimant();
        return new ClaimResponse(claim.getId(), item.getId(), item.getTitle(), item.getDescription(),
                item.getCategory(), item.getLocation(), item.getReportType().name(), item.getStatus().name(),
                reporter.getId(), reporter.getName(), reporter.getEmail(),
                lostItem == null ? null : lostItem.getId(), lostItem == null ? null : lostItem.getTitle(),
                lostItem == null ? null : lostItem.getDescription(), lostItem == null ? null : lostItem.getCategory(),
                lostItem == null ? null : lostItem.getLocation(), lostItem == null ? null : lostItem.getStatus().name(),
                lostReporter == null ? null : lostReporter.getId(), lostReporter == null ? null : lostReporter.getName(),
                lostReporter == null ? null : lostReporter.getEmail(), claimant.getId(), claimant.getName(),
                claimant.getEmail(), claim.getOwnershipDescription(), claim.getPrivateDetails(),
                claim.getStatus().name(), claim.getCreatedAt().toString(), claim.getAdminComment());
    }
}
