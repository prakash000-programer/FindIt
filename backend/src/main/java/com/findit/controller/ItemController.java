package com.findit.controller;

import com.findit.dto.ItemRequest;
import com.findit.dto.ItemResponse;
import com.findit.service.ItemService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/items")
public class ItemController {
    private final ItemService itemService;

    public ItemController(ItemService itemService) {
        this.itemService = itemService;
    }

    @GetMapping
    public List<ItemResponse> list(@RequestParam(defaultValue = "false") boolean mine,
                                   Authentication authentication) {
        if (mine) {
            if (authentication == null) {
                throw new com.findit.exception.ApiException(HttpStatus.UNAUTHORIZED, "Authentication is required.");
            }
            return itemService.mine(authentication.getName());
        }
        return itemService.list();
    }

    @GetMapping("/{id}")
    public ItemResponse get(@PathVariable Long id) {
        return itemService.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ItemResponse create(@Valid @RequestBody ItemRequest request, Authentication authentication) {
        return itemService.create(request, authentication.getName());
    }

    @PutMapping("/{id}")
    public ItemResponse update(@PathVariable Long id, @Valid @RequestBody ItemRequest request,
                               Authentication authentication) {
        return itemService.update(id, request, authentication.getName());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Authentication authentication) {
        itemService.delete(id, authentication.getName());
    }
}
