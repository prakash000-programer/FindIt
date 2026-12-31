package com.findit.controller;

import com.findit.dto.ClaimRequest;
import com.findit.dto.ClaimResponse;
import com.findit.service.ClaimService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/claims")
public class ClaimController {
    private final ClaimService claimService;

    public ClaimController(ClaimService claimService) {
        this.claimService = claimService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ClaimResponse submit(@Valid @RequestBody ClaimRequest request, Authentication authentication) {
        return claimService.submit(request, authentication.getName());
    }

    @GetMapping("/my")
    public List<ClaimResponse> mine(Authentication authentication) {
        return claimService.mine(authentication.getName());
    }

    @GetMapping("/{id}")
    public ClaimResponse get(@PathVariable Long id, Authentication authentication) {
        return claimService.get(id, authentication.getName());
    }
}
