package com.findit.dto;

import com.findit.model.Item;
import java.time.LocalDate;

public record ItemResponse(Long id, String title, String description, String category, String location,
                           String reportType, String status, Long reporterId, String reporterName,
                           String reporterEmail, String createdAt, LocalDate eventDate, String image) {
    public static ItemResponse from(Item item) {
        return new ItemResponse(item.getId(), item.getTitle(), item.getDescription(), item.getCategory(),
                item.getLocation(), item.getReportType().name(), item.getStatus().name(),
                item.getReporter().getId(), item.getReporter().getName(), item.getReporter().getEmail(), item.getCreatedAt().toString(),
                item.getEventDate(), item.getImage());
    }
}
