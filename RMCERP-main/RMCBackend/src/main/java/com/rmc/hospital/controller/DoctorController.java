package com.rmc.hospital.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.rmc.hospital.entity.*;
import com.rmc.hospital.service.DoctorService;
import com.rmc.hospital.repository.VisitRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/doctor")
@CrossOrigin(origins = "*", allowedHeaders = "*", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE})
public class DoctorController {

    private final DoctorService doctorService;
    private final VisitRepository visitRepository;
    private final com.rmc.hospital.repository.PatientRepository patientRepository;
    private final ObjectMapper objectMapper;

    public DoctorController(DoctorService doctorService, 
                            VisitRepository visitRepository, 
                            com.rmc.hospital.repository.PatientRepository patientRepository,
                            ObjectMapper objectMapper) {
        this.doctorService = doctorService;
        this.visitRepository = visitRepository;
        this.patientRepository = patientRepository;
        this.objectMapper = objectMapper;
    }

    // 1. PATIENT SEARCH (FOR DOCTORS)
    @GetMapping("/patients/search")
    public List<Patient> searchPatients(@RequestParam String q) {
        return patientRepository.searchByUhidOrPhone(q); 
    }

    // 2. DOCTOR'S TODAY VISITS
    @GetMapping("/visits/today")
    public ResponseEntity<List<Map<String, Object>>> getTodayVisits(@RequestParam String doctorName) {
        List<Visit> visits = doctorService.getTodayVisits(doctorName);
        List<Map<String, Object>> response = visits.stream().map(v -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", v.getId());
            map.put("uhid", v.getPatient().getUhid());
            map.put("fullName", v.getPatient().getFullName());
            map.put("age", v.getPatient().getAge());
            map.put("gender", v.getPatient().getGender());
            map.put("visitType", v.getVisitType());
            map.put("token", v.getGeneratedToken());
            map.put("department", v.getDepartment() != null ? v.getDepartment() : "");
            map.put("complaint", v.getComplaint() != null ? v.getComplaint() : "");
            map.put("status", (v.getNotes() != null && !v.getNotes().trim().isEmpty()) ? "Completed" : "Waiting");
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
            map.put("visitType", v.getVisitType());
            map.put("doctor", v.getDoctor());
            map.put("complaint", v.getComplaint());
            map.put("notes", v.getNotes());
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    // 4. PATIENT CURRENT MEDICATIONS (Active Meds - Most Recent Only)
    @GetMapping("/patient/medications/{uhid}")
    public ResponseEntity<List<PrescriptionItem>> getPatientMedications(@PathVariable String uhid) {
        List<Prescription> prescriptions = doctorService.getPatientPrescriptions(uhid);
        
        if (prescriptions.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }

        // Get items only from the most recent prescription
        Prescription latest = prescriptions.get(0);
        return ResponseEntity.ok(latest.getItems());
    }

    // 4b. PATIENT PRESCRIPTION HISTORY (Full Records)
    @GetMapping("/patient/prescriptions/{uhid}")
    public ResponseEntity<List<Map<String, Object>>> getPatientPrescriptions(@PathVariable String uhid) {
        List<Prescription> prescriptions = doctorService.getPatientPrescriptions(uhid);
        List<Map<String, Object>> response = prescriptions.stream().map(p -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", p.getId());
            map.put("uhid", p.getUhid());
            map.put("patientName", p.getPatientName());
            map.put("doctorName", p.getDoctorName());
            map.put("date", p.getCreatedAt() != null ? p.getCreatedAt().toString() : "");
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    // 5. VISIT MEDICATIONS
    @GetMapping("/visit/medications/{visitId}")
    public ResponseEntity<List<PrescriptionItem>> getVisitMedications(@PathVariable Long visitId) {
        return ResponseEntity.ok(doctorService.getVisitMedications(visitId));
    }

    // 6. SAVE NOTES
    @PostMapping("/visit/notes")
    public ResponseEntity<?> saveNotes(@RequestBody Map<String, Object> payload) {
        Long visitId = Long.valueOf(payload.get("visitId").toString());
        String notes = (String) payload.get("notes");
        doctorService.saveConsultationNotes(visitId, notes);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Notes saved successfully");
        return ResponseEntity.ok(response);
    }

    // 7. COMPLETE VISIT
    @PostMapping("/visit/complete")
    public ResponseEntity<?> completeVisit(@RequestBody Map<String, Object> payload) {
        Long visitId = Long.valueOf(payload.get("visitId").toString());
        doctorService.completeConsultation(visitId);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Consultation marked as completed");
        return ResponseEntity.ok(response);
    }

    // 8. MEDICINE SEARCH
    @GetMapping("/medicines/search")
    public List<Medicine> searchMedicines(@RequestParam String query) {
        return doctorService.searchMedicines(query);
    }

    // 9. CREATE PRESCRIPTION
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
            
            boolean sendDirect = payload.containsKey("sendDirect") && (boolean) payload.get("sendDirect");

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
                
                Object q = data.get("quantity");
                if (q != null) item.setQuantity(Integer.valueOf(q.toString()));
                
                item.setFood((String) data.get("food"));
                item.setMorning(data.get("morning") != null ? (Boolean) data.get("morning") : false);
                item.setAfternoon(data.get("afternoon") != null ? (Boolean) data.get("afternoon") : false);
                item.setNight(data.get("night") != null ? (Boolean) data.get("night") : false);
                
                return item;
            }).collect(Collectors.toList());

            Prescription saved = doctorService.createPrescription(prescription, items, sendDirect);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Error creating prescription: " + e.getMessage());
        }
    }

    // 10. LAB RECOMMENDATIONS
    @PostMapping("/recommend")
    public ResponseEntity<?> addRecommendation(@RequestBody Map<String, Object> payload) {
        String uhid = (String) payload.get("uhid");
        String doctorName = (String) payload.get("doctorName");
        Long visitId = payload.containsKey("visitId") && payload.get("visitId") != null 
                ? Long.valueOf(payload.get("visitId").toString()) : null;
        boolean sendDirect = payload.containsKey("sendDirect") && (boolean) payload.get("sendDirect");
        List<Map<String, Object>> tests = (List<Map<String, Object>>) payload.get("tests");
        doctorService.addRecommendation(uhid, doctorName, visitId, tests, sendDirect);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Recommendations added successfully");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/lab-results/{uhid}")
    public ResponseEntity<List<LabTest>> getLabResults(@PathVariable String uhid) {
        return ResponseEntity.ok(doctorService.getLabResults(uhid));
    }

    @GetMapping("/lab/tests")
    public ResponseEntity<List<LabTestDefinition>> getAllLabTestDefinitions() {
        return ResponseEntity.ok(doctorService.getAllLabTests());
    }

    @GetMapping("/admitted-patients")
    public ResponseEntity<List<Patient>> getAdmittedPatients() {
        return ResponseEntity.ok(doctorService.getAdmittedPatients());
    }

    @PostMapping("/patient/mark-discharge")
    public ResponseEntity<?> markForDischarge(@RequestBody Map<String, Object> payload) {
        String uhid = (String) payload.get("uhid");
        List<Map<String, Object>> expenses = (List<Map<String, Object>>) payload.get("expenses");
        String doctorName = (String) payload.get("doctorName");
        
        doctorService.markPatientForDischarge(uhid, doctorName, expenses);
        
        return ResponseEntity.ok(Map.of("message", "Patient marked for discharge and expenses sent to billing"));
    }
}
