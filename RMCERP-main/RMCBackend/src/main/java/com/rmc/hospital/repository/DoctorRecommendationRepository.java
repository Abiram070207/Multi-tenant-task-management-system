package com.rmc.hospital.repository;

import com.rmc.hospital.entity.DoctorRecommendation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DoctorRecommendationRepository extends JpaRepository<DoctorRecommendation, Long> {
    List<DoctorRecommendation> findByUhidAndIsBilledFalse(String uhid);
    List<DoctorRecommendation> findByUhidOrderByRecommendedDateDesc(String uhid);
}
