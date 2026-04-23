package com.rmc.hospital.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "lab_tests")
@Data
public class LabTest extends BaseTenantEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String uhid;

    @Column(nullable = false)
    private String patientName;

    private Integer age;
    private String gender;

    @Column(nullable = false)
    private String testName;

    @Column(nullable = false)
    private String billingId;

    private String sampleId;
    private String machineUsed;
    private String methodUsed;
    private String technicianName;

    @Column(name = "doctor_name")
    private String doctorName;

    @Column(nullable = false)
    private String status = "PENDING"; // PENDING, IN_PROGRESS, COMPLETED

    @Column(columnDefinition = "TEXT")
    private String result;

    @Column(name = "result_data", columnDefinition = "TEXT")
    private String resultData; // JSON string for structured readings

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "completed_at")
    private LocalDateTime completedAt;
}
