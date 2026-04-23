package com.rmc.hospital.repository;

import com.rmc.hospital.entity.LabTestDefinition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LabTestDefinitionRepository extends JpaRepository<LabTestDefinition, Long> {
}
