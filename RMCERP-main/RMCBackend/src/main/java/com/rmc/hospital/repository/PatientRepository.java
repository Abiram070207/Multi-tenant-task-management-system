// FINAL RECOMMENDED PatientRepository.java
package com.rmc.hospital.repository;

import com.rmc.hospital.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {

    Optional<Patient> findByUhid(String uhid);
    List<Patient> findByPhone(String phone);
    List<Patient> findByAdmissionStatus(String status);
    
    @Query("SELECT p FROM Patient p WHERE LOWER(p.uhid) LIKE LOWER(CONCAT('%', :query, '%')) OR p.phone LIKE CONCAT('%', :query, '%')")
    List<Patient> searchByUhidOrPhone(String query);
    
    boolean existsByUhid(String uhid);

    // 100% working in Spring Boot 3 + Hibernate 6
    @Query("SELECT COUNT(p) FROM Patient p WHERE CAST(p.registrationDate AS LocalDate) = CURRENT_DATE")
    long countTodayRegistrations();
}