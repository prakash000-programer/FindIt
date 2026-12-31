package com.findit.config;

import com.findit.model.User;
import com.findit.model.UserRole;
import com.findit.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminAccountInitializer {
    @Bean
    CommandLineRunner createInitialAdmin(UserRepository users, PasswordEncoder passwordEncoder,
                                         @Value("${findit.admin.email}") String email,
                                         @Value("${findit.admin.password}") String password) {
        return args -> {
            if (!users.existsByEmailIgnoreCase(email)) {
                users.save(new User("FindIt Administrator", email.toLowerCase(), passwordEncoder.encode(password), UserRole.ADMIN));
            }
        };
    }
}
