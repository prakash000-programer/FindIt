package com.findit.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "claims", indexes = {
        @Index(name = "idx_claims_item_status", columnList = "item_id,status"),
        @Index(name = "idx_claims_claimant", columnList = "claimant_id")
})
public class Claim {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "item_id", nullable = false)
    private Item item;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lost_item_id")
    private Item lostItem;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "claimant_id", nullable = false)
    private User claimant;
    @Column(nullable = false, columnDefinition = "TEXT")
    private String ownershipDescription;
    @Column(nullable = false, columnDefinition = "TEXT")
    private String privateDetails;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ClaimStatus status = ClaimStatus.PENDING;
    @Column(nullable = false)
    private LocalDate createdAt = LocalDate.now();
    @Column(length = 500)
    private String adminComment = "";

    protected Claim() {}

    public Claim(Item item, Item lostItem, User claimant, String ownershipDescription, String privateDetails) {
        this.item = item;
        this.lostItem = lostItem;
        this.claimant = claimant;
        this.ownershipDescription = ownershipDescription;
        this.privateDetails = privateDetails;
    }

    public Long getId() { return id; }
    public Item getItem() { return item; }
    public Item getLostItem() { return lostItem; }
    public User getClaimant() { return claimant; }
    public String getOwnershipDescription() { return ownershipDescription; }
    public String getPrivateDetails() { return privateDetails; }
    public ClaimStatus getStatus() { return status; }
    public LocalDate getCreatedAt() { return createdAt; }
    public String getAdminComment() { return adminComment; }
    public void decide(ClaimStatus status, String comment) {
        this.status = status;
        this.adminComment = comment;
    }
}
