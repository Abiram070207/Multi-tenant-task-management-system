package com.rmc.hospital.repository;

import com.rmc.hospital.entity.LabTest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface LabTestRepository extends JpaRepository<LabTest, Long> {
    List<LabTest> findByStatus(String status);
    List<LabTest> findByUhid(String uhid);
    List<LabTest> findByStatusOrderByCreatedAtDesc(String status);
}
