package com.rmc.hospital.entity;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "patients", uniqueConstraints = @UniqueConstraint(columnNames = "uhid"))
@Data
public class Patient extends BaseTenantEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String uhid;

    @Column(nullable = false, length = 100)
    private String fullName;

    private String gender;
    private Integer age;
    private LocalDate dob;
    private String bloodGroup;
    private String phone;
    private String maritalStatus;
    private String address;
    private String guardian;

    @Column(nullable = false)
    private LocalDate registrationDate = LocalDate.now();

    private String aadharCard;
    private String panNumber;
    private String ofcNumber;

    private String abhaId;
    private String occupation;
    private String income;
    private String complaint;

    private String visitType;
    private String category;
    private String department;
    private String unitOrDoctor;

    // NEW — Ward & Bed
    private String ward;
    private String bedNumber;
    private Long wardId;
    private Long bedId;

    // NEW — Admission Tracking
    private LocalDateTime admissionDate;
    private LocalDateTime dischargeDate;

    // NEW — IP Number
    @Column(length = 20)
    private String ipNo;

    // NEW — Billing
    private boolean billPaid = false;

    // Visits
    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @JsonManagedReference
    private List<Visit> visits = new ArrayList<>();

    @Column(nullable = false, length = 20, columnDefinition = "varchar(20) default 'OP'")
    private String admissionStatus = "OP";

}
