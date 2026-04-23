package com.rmc.hospital.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class PatientResponse {
    private String uhid;
    private String fullName;
    private String message;

    public PatientResponse(String uhid, String fullName, String message) {
        this.uhid = uhid;
        this.fullName = fullName;
        this.message = message;
    }
}