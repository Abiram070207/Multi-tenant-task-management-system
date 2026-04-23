package com.rmc.hospital.repository;

import com.rmc.hospital.entity.Bed;
import com.rmc.hospital.entity.Ward;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BedRepository extends JpaRepository<Bed, Long> {
    List<Bed> findByWardAndAvailableTrue(Ward ward);
    Optional<Bed> findByBedNumberAndWard(String bedNumber, Ward ward);
}
