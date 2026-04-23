// src/main/java/com/rmc/hospital/entity/User.java
package com.rmc.hospital.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "users")
@Data
public class User extends BaseTenantEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String role; // ADMIN, FRONTDESK, DOCTOR, BILLING, PHARMACY

    private boolean active = true;

    // Doctor-specific fields
    private String department;
    private String roomNumber;
    private String block;
}