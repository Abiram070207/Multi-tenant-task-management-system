package com.rmc.hospital.service;

import com.rmc.hospital.dto.PatientRequest;
import com.rmc.hospital.dto.PatientResponse;
import com.rmc.hospital.entity.Patient;
import com.rmc.hospital.repository.PatientRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    public PatientResponse registerPatient(PatientRequest request) {
        LocalDate today = LocalDate.now();
        long todayCount = patientRepository.countTodayRegistrations() + 1;

        String uhid = today.format(DateTimeFormatter.ofPattern("yyyy-MM-dd")) +
                "-" + String.format("%04d", todayCount);

        Patient patient = new Patient();
        patient.setUhid(uhid);
        patient.setFullName(request.getFullName());
        patient.setGender(request.getGender());
        patient.setAge(request.getAge());
        patient.setDob(request.getDob());
        patient.setBloodGroup(request.getBloodGroup());
        patient.setPhone(request.getPhone());
        patient.setMaritalStatus(request.getMaritalStatus());
        patient.setAddress(request.getAddress());
        patient.setGuardian(request.getGuardian());

        patientRepository.save(patient);

        return new PatientResponse(uhid, request.getFullName(), "Patient registered successfully!");
    }
}