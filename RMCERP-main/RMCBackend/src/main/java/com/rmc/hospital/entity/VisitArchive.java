package com.rmc.hospital.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "visit_archives")
public class VisitArchive extends BaseTenantEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Patient snapshot
    private String uhid;
    @Column(name = "patient_full_name")
    private String patientFullName;
    @Column(name = "patient_age")
    private Integer patientAge;
    @Column(name = "patient_gender")
    private String patientGender;
    @Column(name = "patient_phone")
    private String patientPhone;

    // Visit snapshot
    @Column(name = "visit_type")
    private String visitType;
    private String department;
    private String doctor;
    private String roomNumber;
    private String block;
    @Column(columnDefinition = "TEXT")
    private String complaint;
    private String ward;
    @Column(name = "bed_number")
    private String bedNumber;
    @Column(name = "token_or_ip")
    private String tokenOrIp;

    @Column(name = "visit_date_time")
    private LocalDateTime visitDateTime;

    @Column(name = "archived_at")
    private LocalDateTime archivedAt;

    public VisitArchive() { }

    // Getters and setters (omitted for brevity in this snippet - generate them)
    // You can use Lombok (@Data) if your project uses Lombok.

    // Add all getters and setters or Lombok annotations here.
    // Example:
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUhid() { return uhid; }
    public void setUhid(String uhid) { this.uhid = uhid; }

    public String getPatientFullName() { return patientFullName; }
    public void setPatientFullName(String patientFullName) { this.patientFullName = patientFullName; }

    public Integer getPatientAge() { return patientAge; }
    public void setPatientAge(Integer patientAge) { this.patientAge = patientAge; }

    public String getPatientGender() { return patientGender; }
    public void setPatientGender(String patientGender) { this.patientGender = patientGender; }

    public String getPatientPhone() { return patientPhone; }
    public void setPatientPhone(String patientPhone) { this.patientPhone = patientPhone; }

    public String getVisitType() { return visitType; }
    public void setVisitType(String visitType) { this.visitType = visitType; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getDoctor() { return doctor; }
    public void setDoctor(String doctor) { this.doctor = doctor; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public String getBlock() { return block; }
    public void setBlock(String block) { this.block = block; }

    public String getComplaint() { return complaint; }
    public void setComplaint(String complaint) { this.complaint = complaint; }

    public String getWard() { return ward; }
    public void setWard(String ward) { this.ward = ward; }

    public String getBedNumber() { return bedNumber; }
    public void setBedNumber(String bedNumber) { this.bedNumber = bedNumber; }

    public String getTokenOrIp() { return tokenOrIp; }
    public void setTokenOrIp(String tokenOrIp) { this.tokenOrIp = tokenOrIp; }

    public LocalDateTime getVisitDateTime() { return visitDateTime; }
    public void setVisitDateTime(LocalDateTime visitDateTime) { this.visitDateTime = visitDateTime; }

    public LocalDateTime getArchivedAt() { return archivedAt; }
    public void setArchivedAt(LocalDateTime archivedAt) { this.archivedAt = archivedAt; }
}
