package com.findit.service;

import com.findit.dto.ItemRequest;
import com.findit.dto.ItemResponse;
import com.findit.exception.ApiException;
import com.findit.model.ClaimStatus;
import com.findit.model.Item;
import com.findit.model.ItemStatus;
import com.findit.model.User;
import com.findit.model.UserRole;
import com.findit.repository.ItemRepository;
import com.findit.repository.ClaimRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ItemService {
    private final ItemRepository items;
    private final ClaimRepository claims;
    private final CurrentUserService currentUser;

    public ItemService(ItemRepository items, ClaimRepository claims, CurrentUserService currentUser) {
        this.items = items;
        this.claims = claims;
        this.currentUser = currentUser;
    }

    @Transactional
    public List<ItemResponse> list() {
        return items.findAllByOrderByCreatedAtDesc().stream()
                .peek(this::restorePendingClaimedItem)
                .map(ItemResponse::from).toList();
    }

    @Transactional
    public List<ItemResponse> mine(String email) {
        User user = currentUser.require(email);
        return items.findByReporterIdOrderByCreatedAtDesc(user.getId()).stream()
                .peek(this::restorePendingClaimedItem)
                .map(ItemResponse::from).toList();
    }

    @Transactional
    public ItemResponse get(Long id) {
        Item item = requireItem(id);
        restorePendingClaimedItem(item);
        return ItemResponse.from(item);
    }

    @Transactional
    public ItemResponse create(ItemRequest request, String email) {
        User reporter = currentUser.require(email);
        Item item = items.save(new Item(request.title().trim(), request.description().trim(),
                request.category().trim(), request.location().trim(), request.reportType(), reporter, request.image(),
                request.eventDate()));
        return ItemResponse.from(item);
    }

    @Transactional
    public ItemResponse update(Long id, ItemRequest request, String email) {
        Item item = requireItem(id);
        User user = currentUser.require(email);
        ensureOwnerOrAdmin(item, user);
        item.update(request.title().trim(), request.description().trim(), request.category().trim(),
                request.location().trim(), request.image(), request.eventDate());
        return ItemResponse.from(item);
    }

    @Transactional
    public void delete(Long id, String email) {
        Item item = requireItem(id);
        User user = currentUser.require(email);
        ensureOwnerOrAdmin(item, user);
        if (user.getRole() == UserRole.ADMIN) {
            item.setStatus(ItemStatus.REMOVED);
            return;
        }
        if (claims.existsByItemId(id) || claims.existsByLostItemId(id)) {
            throw new ApiException(HttpStatus.CONFLICT, "Items with ownership claims cannot be deleted.");
        }
        items.delete(item);
    }

    @Transactional(readOnly = true)
    public Item requireItem(Long id) {
        return items.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Item not found."));
    }

    private void ensureOwnerOrAdmin(Item item, User user) {
        if (!item.getReporter().getId().equals(user.getId()) && user.getRole() != UserRole.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only manage your own item reports.");
        }
    }

    private void restorePendingClaimedItem(Item item) {
        if (item.getStatus() == ItemStatus.CLAIMED &&
                claims.existsByItemIdAndStatus(item.getId(), ClaimStatus.PENDING)) {
            item.setStatus(ItemStatus.ACTIVE);
        }
    }
}
