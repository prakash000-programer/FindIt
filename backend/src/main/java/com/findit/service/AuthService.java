package com.findit.service;

import com.findit.dto.AuthResponse;
import com.findit.dto.LoginRequest;
import com.findit.dto.RegisterRequest;
import com.findit.dto.UserResponse;
import com.findit.exception.ApiException;
import com.findit.model.User;
import com.findit.model.UserRole;
import com.findit.repository.UserRepository;
import com.findit.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository users, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        User user = users.save(new User(request.name().trim(), email,
                passwordEncoder.encode(request.password()), UserRole.USER));
        return new AuthResponse(UserResponse.from(user), jwtService.createToken(user));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = users.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));
        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }
        return new AuthResponse(UserResponse.from(user), jwtService.createToken(user));
    }

    @Transactional(readOnly = true)
    public UserResponse currentUser(String email) {
        User user = users.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Account no longer exists."));
        return UserResponse.from(user);
    }
}
