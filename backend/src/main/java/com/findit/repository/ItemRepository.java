package com.findit.repository;

import com.findit.model.Item;
import com.findit.model.ItemStatus;
import com.findit.model.ReportType;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ItemRepository extends JpaRepository<Item, Long> {
    java.util.List<Item> findAllByOrderByCreatedAtDesc();
    java.util.List<Item> findByReporterIdOrderByCreatedAtDesc(Long reporterId);
    long countByReportType(ReportType reportType);
    long countByStatus(ItemStatus status);
}
