package com.rmc.hospital.service;

import com.rmc.hospital.dto.VisitArchiveDto;
import com.rmc.hospital.entity.VisitArchive;
import com.rmc.hospital.repository.VisitArchiveRepository;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import jakarta.persistence.criteria.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class VisitArchiveService {

    private final VisitArchiveRepository repo;

    public VisitArchiveService(VisitArchiveRepository repo) {
        this.repo = repo;
    }

    public VisitArchive save(VisitArchive archive) {
        if (archive.getArchivedAt() == null) {
            archive.setArchivedAt(LocalDateTime.now());
        }
        return repo.save(archive);
    }

    /**
     * Search with optional filters: startDate, endDate, type (OPD/Admission), query across uhid/name/phone
     */
    public List<VisitArchiveDto> search(LocalDate startDate, LocalDate endDate, String visitType, String query) {
        Specification<VisitArchive> spec = buildSpec(startDate, endDate, visitType, query);
        List<VisitArchive> results = repo.findAll(spec);
        return results.stream().map(this::toDto).collect(Collectors.toList());
    }

    private Specification<VisitArchive> buildSpec(LocalDate startDate, LocalDate endDate, String visitType, String query) {
        return (root, cq, cb) -> {
            Predicate p = cb.conjunction();
            if (startDate != null) {
                LocalDateTime start = startDate.atStartOfDay();
                p = cb.and(p, cb.greaterThanOrEqualTo(root.get("visitDateTime"), start));
            }
            if (endDate != null) {
                LocalDateTime end = endDate.atTime(LocalTime.MAX);
                p = cb.and(p, cb.lessThanOrEqualTo(root.get("visitDateTime"), end));
            }
            if (visitType != null && !visitType.trim().isEmpty()) {
                p = cb.and(p, cb.equal(root.get("visitType"), visitType));
            }
            if (query != null && !query.trim().isEmpty()) {
                String q = "%" + query.trim().toLowerCase() + "%";
                Predicate q1 = cb.like(cb.lower(root.get("uhid")), q);
                Predicate q2 = cb.like(cb.lower(root.get("patientFullName")), q);
                Predicate q3 = cb.like(cb.lower(root.get("patientPhone")), q);
                p = cb.and(p, cb.or(q1, q2, q3));
            }
            return p;
        };
    }

    private VisitArchiveDto toDto(VisitArchive e) {
        VisitArchiveDto d = new VisitArchiveDto();
        d.setId(e.getId());
        d.setUhid(e.getUhid());
        d.setPatientFullName(e.getPatientFullName());
        d.setPatientAge(e.getPatientAge());
        d.setPatientGender(e.getPatientGender());
        d.setPatientPhone(e.getPatientPhone());
        d.setVisitType(e.getVisitType());
        d.setDepartment(e.getDepartment());
        d.setDoctor(e.getDoctor());
        d.setRoomNumber(e.getRoomNumber());
        d.setBlock(e.getBlock());
        d.setComplaint(e.getComplaint());
        d.setWard(e.getWard());
        d.setBedNumber(e.getBedNumber());
        d.setTokenOrIp(e.getTokenOrIp());
        d.setVisitDateTime(e.getVisitDateTime());
        d.setArchivedAt(e.getArchivedAt());
        return d;
    }
}
