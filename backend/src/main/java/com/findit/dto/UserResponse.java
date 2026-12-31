package com.findit.dto;

import com.findit.model.User;

public record UserResponse(Long id, String name, String email, String role, String status, String createdAt) {
    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getRole().name(),
                user.getStatus(), user.getCreatedAt().toString());
    }
}
