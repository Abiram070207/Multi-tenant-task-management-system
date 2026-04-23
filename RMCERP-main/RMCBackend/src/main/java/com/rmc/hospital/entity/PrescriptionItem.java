package com.rmc.hospital.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "prescription_items")
@Data
public class PrescriptionItem extends BaseTenantEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "prescription_id", nullable = false)
    @JsonBackReference
    private Prescription prescription;

    @Column(nullable = false)
    private String medicineName;

    private String frequency; // e.g., "1-0-1"
    private String food; // e.g., "After Food", "Before Food"
    
    private Boolean morning;
    private Boolean afternoon;
    private Boolean night;

    private String dosage;
    private String duration;
    private Integer quantity;
}
