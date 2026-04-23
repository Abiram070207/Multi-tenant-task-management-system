package com.rmc.hospital.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "lab_tests")
@Data
public class LabTest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String uhid;

    @Column(nullable = false)
    private String patientName;

    @Column(nullable = false)
    private String testName;

    @Column(nullable = false)
    private String billingId;

    @Column(name = "doctor_name")
    private String doctorName;

    @Column(nullable = false)
    private String status = "PENDING"; // PENDING, COMPLETED

    @Column(columnDefinition = "TEXT")
    private String result;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "completed_at")
    private LocalDateTime completedAt;
}
