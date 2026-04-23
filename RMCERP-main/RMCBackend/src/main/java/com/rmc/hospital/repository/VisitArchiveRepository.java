package com.rmc.hospital.repository;

import com.rmc.hospital.entity.VisitArchive;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface VisitArchiveRepository extends JpaRepository<VisitArchive, Long>, JpaSpecificationExecutor<VisitArchive> {
    // JpaSpecificationExecutor used to build dynamic filters in service
}
