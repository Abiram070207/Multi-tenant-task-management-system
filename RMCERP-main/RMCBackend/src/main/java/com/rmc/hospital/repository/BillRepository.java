package com.rmc.hospital.repository;

import com.rmc.hospital.entity.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BillRepository extends JpaRepository<Bill, Long> {
    Optional<Bill> findByBillingId(String billingId);
    List<Bill> findByUhid(String uhid);
}
