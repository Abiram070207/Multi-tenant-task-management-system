package com.rmc.hospital.repository;

import com.rmc.hospital.entity.Ward;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface WardRepository extends JpaRepository<Ward, Long> {
    Optional<Ward> findByName(String name);
}
