package com.rmc.hospital.repository;

import com.rmc.hospital.entity.Visit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface VisitRepository extends JpaRepository<Visit, Long> {
    @org.springframework.data.jpa.repository.Query("SELECT v FROM Visit v WHERE (v.doctor = :doctor OR v.doctor = CONCAT('Dr. ', :doctor)) AND v.visitDateTime BETWEEN :start AND :end")
    List<Visit> findByDoctorFlexible(String doctor, LocalDateTime start, LocalDateTime end);
    
    List<Visit> findByPatientUhidOrderByVisitDateTimeDesc(String uhid);
}