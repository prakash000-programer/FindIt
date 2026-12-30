package com.findit.dto;

import com.findit.model.ReportType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record ItemRequest(
        @NotBlank @Size(max = 140) String title,
        @NotBlank @Size(max = 10000) String description,
        @NotBlank @Size(max = 60) String category,
        @NotBlank @Size(max = 180) String location,
        @NotNull ReportType reportType,
        LocalDate eventDate,
        @Size(max = 7000000) String image) {}
