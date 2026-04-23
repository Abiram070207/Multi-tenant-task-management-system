package com.rmc.hospital.repository;

import com.rmc.hospital.entity.Prescription;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {
    List<Prescription> findByIssuedFalse();
    List<Prescription> findByIssued(Boolean issued);
    List<Prescription> findByUhid(String uhid);
    List<Prescription> findByUhidOrderByCreatedAtDesc(String uhid);
    List<Prescription> findByVisitId(Long visitId);
}
