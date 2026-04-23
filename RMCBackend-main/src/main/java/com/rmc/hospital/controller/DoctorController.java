package com.rmc.hospital.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.rmc.hospital.entity.*;
import com.rmc.hospital.service.DoctorService;
import com.rmc.hospital.repository.VisitRepository;
import com.rmc.hospital.entity.LabTest; // Added import
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/doctor")
@CrossOrigin(origins = "*")
public class DoctorController {

    private final DoctorService doctorService;
    private final VisitRepository visitRepository;
    private final ObjectMapper objectMapper;
    private final PatientSearchController patientSearchController; // Re-use existing search logic

    public DoctorController(DoctorService doctorService, 
                            VisitRepository visitRepository, 
                            ObjectMapper objectMapper,
                            PatientSearchController patientSearchController) {
        this.doctorService = doctorService;
        this.visitRepository = visitRepository;
        this.objectMapper = objectMapper;
        this.patientSearchController = patientSearchController;
    }

    // 1. PATIENT SEARCH (For the new screen)
    @GetMapping("/patients/search")
    public ResponseEntity<List<Map<String, Object>>> searchPatients(@RequestParam("q") String q) {
        return patientSearchController.searchRealtime(q);
    }

    // 2. TODAY'S VISITS (For dashboard)
    @GetMapping("/visits/today")
    public ResponseEntity<List<Map<String, Object>>> getTodayVisits(@RequestParam String doctorName) {
        System.out.println(">>> Fetching today's visits for doctor: '" + doctorName + "'");
        List<Visit> visits = doctorService.getTodayVisits(doctorName);
        System.out.println(">>> Found " + visits.size() + " visits.");
        List<Map<String, Object>> response = visits.stream().map(v -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", v.getId());
            map.put("uhid", v.getPatient().getUhid());
            map.put("fullName", v.getPatient().getFullName());
            map.put("age", v.getPatient().getAge());
            map.put("gender", v.getPatient().getGender());
            map.put("token", v.getGeneratedToken());
            map.put("department", v.getDepartment() != null ? v.getDepartment() : "");
            map.put("complaint", v.getComplaint() != null ? v.getComplaint() : "");
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    // 3. PATIENT HISTORY
    @GetMapping("/patient/history/{uhid}")
    public ResponseEntity<List<Map<String, Object>>> getPatientHistory(@PathVariable String uhid) {
        List<Visit> history = doctorService.getPatientHistory(uhid);
        List<Map<String, Object>> response = history.stream().map(v -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", v.getId());
            map.put("date", v.getVisitDateTime().toString());
            map.put("doctor", v.getDoctor() != null ? v.getDoctor() : "");
            map.put("visitType", v.getVisitType() != null ? v.getVisitType() : "");
            map.put("notes", v.getNotes() != null ? v.getNotes() : "");
            map.put("complaint", v.getComplaint() != null ? v.getComplaint() : "");
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    // 4. CURRENT MEDICATIONS
    @GetMapping("/patient/medications/{uhid}")
    public ResponseEntity<List<Map<String, Object>>> getPatientMedications(@PathVariable String uhid) {
        List<Prescription> prescriptions = doctorService.getPatientPrescriptions(uhid);
        List<Map<String, Object>> allItems = prescriptions.stream()
                .flatMap(p -> p.getItems().stream())
                .map(item -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("name", item.getMedicineName());
                    map.put("dosage", item.getDosage() != null ? item.getDosage() : "");
                    map.put("frequency", item.getFrequency() != null ? item.getFrequency() : "");
                    map.put("duration", item.getDuration() != null ? item.getDuration() : "");
                    return map;
                })
                .collect(Collectors.toList());
        return ResponseEntity.ok(allItems);
    }

    @GetMapping("/visit/medications/{visitId}")
    public ResponseEntity<List<Map<String, Object>>> getVisitMedications(@PathVariable Long visitId) {
        List<PrescriptionItem> items = doctorService.getVisitMedications(visitId);
        List<Map<String, Object>> response = items.stream().map(item -> {
            Map<String, Object> map = new HashMap<>();
            map.put("name", item.getMedicineName());
            map.put("dosage", item.getDosage() != null ? item.getDosage() : "");
            map.put("frequency", item.getFrequency() != null ? item.getFrequency() : "");
            map.put("duration", item.getDuration() != null ? item.getDuration() : "");
            map.put("food", item.getFood() != null ? item.getFood() : "");
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    // 5. CONSULTATION NOTES
    @PostMapping("/visit/notes")
    public ResponseEntity<?> saveNotes(@RequestBody Map<String, Object> payload) {
        Long visitId = Long.valueOf(payload.get("visitId").toString());
        String notes = (String) payload.get("notes");
        doctorService.saveConsultationNotes(visitId, notes);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Notes saved successfully");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/visit/notes/{visitId}")
    public ResponseEntity<?> getNotes(@PathVariable Long visitId) {
        return visitRepository.findById(visitId)
                .map(v -> {
                    Map<String, String> response = new HashMap<>();
                    response.put("notes", v.getNotes() != null ? v.getNotes() : "");
                    return ResponseEntity.ok(response);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // 6. MEDICINE SEARCH
    @GetMapping("/medicines/search")
    public ResponseEntity<List<Medicine>> searchMedicines(@RequestParam String query) {
        return ResponseEntity.ok(doctorService.searchMedicines(query));
    }

    // 7. CREATE PRESCRIPTION (Supports both simple and detailed data)
    @PostMapping("/prescription")
    public ResponseEntity<?> createPrescription(@RequestBody Map<String, Object> payload) {
        try {
            Prescription prescription = new Prescription();
            prescription.setUhid((String) payload.get("uhid"));
            prescription.setPatientName((String) payload.get("patientName"));
            prescription.setDoctorName((String) payload.get("doctorName"));
            prescription.setDepartment((String) payload.get("department"));
            
            if (payload.containsKey("visitId") && payload.get("visitId") != null) {
                prescription.setVisitId(Long.valueOf(payload.get("visitId").toString()));
            }

            Object medicationsObj = payload.get("medications");
            List<Map<String, Object>> itemsData;
            
            if (medicationsObj instanceof String) {
                itemsData = objectMapper.readValue((String) medicationsObj, new TypeReference<List<Map<String, Object>>>() {});
            } else {
                itemsData = (List<Map<String, Object>>) medicationsObj;
            }

            List<PrescriptionItem> items = itemsData.stream().map(data -> {
                PrescriptionItem item = new PrescriptionItem();
                item.setMedicineName((String) data.get("name"));
                item.setDosage((String) data.get("dosage"));
                item.setFrequency((String) data.get("frequency"));
                item.setDuration((String) data.get("duration"));
                
                // Optional fields (if coming from the detailed dashboard)
                item.setFood((String) data.get("food"));
                item.setMorning(data.get("morning") != null ? (Boolean) data.get("morning") : false);
                item.setAfternoon(data.get("afternoon") != null ? (Boolean) data.get("afternoon") : false);
                item.setNight(data.get("night") != null ? (Boolean) data.get("night") : false);
                
                return item;
            }).collect(Collectors.toList());

            doctorService.createPrescription(prescription, items);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Prescription created successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }

    // 8. LAB RECOMMENDATIONS
    @PostMapping("/recommend")
    public ResponseEntity<?> addRecommendation(@RequestBody Map<String, Object> payload) {
        String uhid = (String) payload.get("uhid");
        String doctorName = (String) payload.get("doctorName");
        List<Map<String, Object>> tests = (List<Map<String, Object>>) payload.get("tests");
        doctorService.addRecommendation(uhid, doctorName, tests);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Recommendations added successfully");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/recommendations/{uhid}")
    public ResponseEntity<List<Map<String, Object>>> getRecommendations(@PathVariable String uhid) {
        List<DoctorRecommendation> recs = doctorService.getRecommendations(uhid);
        List<Map<String, Object>> response = recs.stream().map(r -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", r.getId());
            map.put("uhid", r.getUhid());
            map.put("testName", r.getTestName());
            map.put("doctorName", r.getDoctorName());
            map.put("price", r.getPrice());
            map.put("recommendedDate", r.getRecommendedDate().toString());
            map.put("isBilled", r.isBilled());
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/lab-results/{uhid}")
    public ResponseEntity<List<LabTest>> getLabResults(@PathVariable String uhid) {
        return ResponseEntity.ok(doctorService.getLabResults(uhid));
    }
}
