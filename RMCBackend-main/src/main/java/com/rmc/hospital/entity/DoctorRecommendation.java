package com.rmc.hospital.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "doctor_recommendations")
@Data
public class DoctorRecommendation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String uhid;

    @Column(nullable = false)
    private String testName;

    @Column(name = "doctor_name")
    private String doctorName;

    private Double price;

    @Column(name = "recommended_date")
    private LocalDateTime recommendedDate = LocalDateTime.now();

    @Column(name = "is_billed")
    private boolean isBilled = false;
}
