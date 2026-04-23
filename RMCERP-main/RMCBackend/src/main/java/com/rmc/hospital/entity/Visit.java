// src/main/java/com/rmc/hospital/entity/Visit.java

package com.rmc.hospital.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "visits")
@Data
public class Visit extends BaseTenantEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    @JsonBackReference   // ← ADD THIS LINE
    private Patient patient;

    @Column(name = "visit_type", nullable = false, length = 20)
    private String visitType;        // "OPD" or "Admission"

    @Column(length = 100)
    private String department;

    @Column(length = 100)
    private String doctor;

    @Column(length = 50)
    private String roomNumber;

    @Column(length = 100)
    private String block;

    @Column(columnDefinition = "TEXT")
    private String complaint;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(length = 100)
    private String ward;

    @Column(name = "bed_number", length = 50)
    private String bedNumber;

    private Long wardId;
    private Long bedId;

    @Column(length = 20)
    private String status = "WAITING"; // WAITING, COMPLETED

    @Column(name = "visit_date_time", nullable = false)
    private LocalDateTime visitDateTime = LocalDateTime.now();

    // Optional: Token number (for OPD printing later)
    @Transient // Not stored in DB yet — we generate it on the fly
    private String tokenNumber;

    // Explicit getter to ensure it's never null
    public LocalDateTime getVisitDateTime() {
        return visitDateTime != null ? visitDateTime : LocalDateTime.now();
    }

    // Helper to generate token like OPD-0001 or ADM0001
    public String getGeneratedToken() {
        if (id == null) return "N/A";
        String prefix = "OPD".equalsIgnoreCase(visitType) ? "OPD" : "ADM";
        return String.format("%s-%04d", prefix, id);
    }
}