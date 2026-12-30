package com.findit.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "items")
public class Item {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 140)
    private String title;
    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;
    @Column(nullable = false, length = 60)
    private String category;
    @Column(nullable = false, length = 180)
    private String location;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ReportType reportType;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ItemStatus status = ItemStatus.ACTIVE;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reporter_id", nullable = false)
    private User reporter;
    @Column(nullable = false)
    private LocalDate createdAt = LocalDate.now();
    private LocalDate eventDate;
    @Column(columnDefinition = "TEXT")
    private String image;

    protected Item() {}

    public Item(String title, String description, String category, String location, ReportType reportType,
                User reporter, String image, LocalDate eventDate) {
        this.title = title;
        this.description = description;
        this.category = category;
        this.location = location;
        this.reportType = reportType;
        this.reporter = reporter;
        this.image = image;
        this.eventDate = eventDate;
    }

    public void update(String title, String description, String category, String location, String image, LocalDate eventDate) {
        this.title = title;
        this.description = description;
        this.category = category;
        this.location = location;
        this.image = image;
        this.eventDate = eventDate;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getCategory() { return category; }
    public String getLocation() { return location; }
    public ReportType getReportType() { return reportType; }
    public ItemStatus getStatus() { return status; }
    public User getReporter() { return reporter; }
    public LocalDate getCreatedAt() { return createdAt; }
    public LocalDate getEventDate() { return eventDate; }
    public String getImage() { return image; }
    public void setStatus(ItemStatus status) { this.status = status; }
}
