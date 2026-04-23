package com.rmc.hospital.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "lab_test_definitions")
@Data
public class LabTestDefinition extends BaseTenantEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false)
    private Double price;

    private String category; // e.g., Blood, Radiology, Pathology
}
