package com.findit.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ClaimRequest(
        @NotNull Long itemId,
        @NotNull Long lostItemId,
        @NotBlank @Size(max = 10000) String ownershipDescription,
        @NotBlank @Size(max = 10000) String privateDetails) {}
