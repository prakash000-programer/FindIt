package com.findit.dto;

public record AdminDashboardResponse(long totalUsers, long totalItems, long lostItems, long foundItems,
                                     long pendingClaims, long returnedItems) {}
