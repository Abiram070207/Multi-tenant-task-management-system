package com.rmc.hospital.controller;

import com.rmc.hospital.entity.Prescription;
import com.rmc.hospital.repository.PrescriptionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/api/prescriptions")
@CrossOrigin(origins = "*")
public class PrescriptionController {

    private final PrescriptionRepository prescriptionRepository;
    private final com.rmc.hospital.repository.DoctorRecommendationRepository resultRepository;
    private final com.rmc.hospital.repository.PatientRepository patientRepository;
    private final com.rmc.hospital.repository.UserRepository userRepository;

    public PrescriptionController(PrescriptionRepository prescriptionRepository,
            com.rmc.hospital.repository.DoctorRecommendationRepository resultRepository,
            com.rmc.hospital.repository.PatientRepository patientRepository,
            com.rmc.hospital.repository.UserRepository userRepository) {
        this.prescriptionRepository = prescriptionRepository;
        this.resultRepository = resultRepository;
        this.patientRepository = patientRepository;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<?> createPrescription(@RequestBody Map<String, Object> payload) {
        try {
            String uhid = (String) payload.get("uhid");
            String doctorName = (String) payload.get("doctorName");

            // 1. Just Validate Patient Exists
            boolean uniqueIdExists = patientRepository.existsByUhid(uhid);
            if (!uniqueIdExists) {
                throw new RuntimeException("Patient not found: " + uhid);
            }

            // 2. Create Prescription Header
            Prescription prescription = new Prescription();
            prescription.setUhid(uhid);
            prescription.setDoctorName(doctorName);
            prescription.setIssued(false);
            // No date column in DB, so we don't set it.

            Prescription saved = prescriptionRepository.save(prescription);

            // 3. Save Medicines rows
            Object medsObj = payload.get("medications");
            if (medsObj != null && medsObj instanceof String) {
                String medsJson = (String) medsObj;
                if (!medsJson.isEmpty()) {
                    ObjectMapper mapper = new ObjectMapper();
                    List<Map<String, String>> medList = mapper.readValue(medsJson,
                            new TypeReference<List<Map<String, String>>>() {
                            });

                    for (Map<String, String> med : medList) {
                        com.rmc.hospital.entity.DoctorRecommendation rec = new com.rmc.hospital.entity.DoctorRecommendation();
                        rec.setUhid(uhid);
                        String desc = "MED: " + med.get("name") + " " + med.get("dosage") +
                                " (" + med.get("frequency") + ") for " + med.get("duration");
                        rec.setTestName(desc);
                        rec.setPrice(0.0);
                        rec.setRecommendedDate(java.time.LocalDateTime.now());
                        rec.setBilled(false);
                        resultRepository.save(rec);
                    }
                }
            }

            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Error creating prescription: " + e.getMessage());
        }
    }

    @GetMapping("/pending")
    public List<Map<String, Object>> getPendingPrescriptions() {
        return getPrescriptionsByIssuedStatus(false);
    }

    @GetMapping("/issued")
    public List<Map<String, Object>> getIssuedPrescriptions() {
        return getPrescriptionsByIssuedStatus(true);
    }

    private List<Map<String, Object>> getPrescriptionsByIssuedStatus(boolean issued) {
        List<Prescription> list = prescriptionRepository.findByIssued(issued);
        return list.stream().map(p -> {
            Map<String, Object> map = new java.util.HashMap<>();
            map.put("id", p.getId());
            map.put("uhid", p.getUhid());

            // Need patient name
            String patientName = patientRepository.findByUhid(p.getUhid())
                    .map(com.rmc.hospital.entity.Patient::getFullName)
                    .orElse(p.getPatientName() != null ? p.getPatientName() : "Unknown");
            map.put("patientName", patientName);

            map.put("doctorName", p.getDoctorName());
            map.put("department", p.getDepartment() != null ? p.getDepartment() : "OPD");
            map.put("date", p.getCreatedAt() != null ? p.getCreatedAt().toLocalDate().toString() : LocalDate.now().toString());
            map.put("status", issued ? "Issued" : "Pending");
            
            // Include actual items
            List<Map<String, Object>> items = p.getItems().stream().map(item -> {
                Map<String, Object> itemMap = new java.util.HashMap<>();
                itemMap.put("id", item.getId());
                itemMap.put("medicineName", item.getMedicineName());
                itemMap.put("dosage", item.getDosage());
                itemMap.put("frequency", item.getFrequency());
                itemMap.put("duration", item.getDuration());
                itemMap.put("food", item.getFood());
                return itemMap;
            }).collect(java.util.stream.Collectors.toList());
            
            map.put("medications", items);
            return map;
        }).collect(java.util.stream.Collectors.toList());
    }

    @PostMapping("/issue/{id}")
    public ResponseEntity<?> issuePrescription(@PathVariable Long id) {
        return prescriptionRepository.findById(id)
                .map(p -> {
                    p.setIssued(true);
                    prescriptionRepository.save(p);
                    return ResponseEntity.ok().body(Map.of("message", "Prescription issued successfully"));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
