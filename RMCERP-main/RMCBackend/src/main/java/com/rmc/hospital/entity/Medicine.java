package com.rmc.hospital.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "medicines")
@Data
public class Medicine extends BaseTenantEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    private String type; // e.g., "Tablet", "Capsule", "Syrup"

    @Column(nullable = false)
    private Integer stockQuantity = 0;

    private Double price;
}
