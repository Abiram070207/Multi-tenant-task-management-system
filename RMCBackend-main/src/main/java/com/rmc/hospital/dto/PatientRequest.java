package com.rmc.hospital.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class PatientRequest {
    private String fullName;
    private String gender;
    private Integer age;
    private LocalDate dob;
    private String bloodGroup;
    private String phone;
    private String maritalStatus;
    private String address;
    private String guardian;
}