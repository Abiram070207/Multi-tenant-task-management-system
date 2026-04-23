package com.rmc.hospital.controller;

import com.rmc.hospital.entity.Patient;
import com.rmc.hospital.entity.Visit;
import com.rmc.hospital.entity.Bed;
import com.rmc.hospital.entity.Ward;
import com.rmc.hospital.repository.PatientRepository;
import com.rmc.hospital.repository.VisitRepository;
import com.rmc.hospital.repository.BedRepository;
import com.rmc.hospital.repository.WardRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/visits")
@CrossOrigin(origins = "*")
public class VisitController {

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private VisitRepository visitRepository;

    @Autowired
    private BedRepository bedRepository;

    @Autowired
    private WardRepository wardRepository;


    // ---------------------------------------------------------------
    // 1. Search Patients (existing)
    // ---------------------------------------------------------------
    @GetMapping("/search")
    public ResponseEntity<List<Map<String, Object>>> searchPatients(@RequestParam String query) {
        if (query == null || query.trim().isEmpty()) {
            return ResponseEntity.ok(new ArrayList<>());
        }
        String q = query.toLowerCase();

        List<Map<String, Object>> results = patientRepository.findAll().stream()
                .filter(p -> p.getUhid().toLowerCase().contains(q) ||
                        p.getFullName().toLowerCase().contains(q) ||
                        p.getPhone().contains(query))
                .map(p -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("uhid", p.getUhid());
                    map.put("fullName", p.getFullName());
                    map.put("age", p.getAge());
                    map.put("gender", p.getGender());
                    map.put("phone", p.getPhone());
                    map.put("admissionStatus", p.getAdmissionStatus() != null ? p.getAdmissionStatus() : "OP");
                    return map;
                })
                .limit(20)
                .collect(Collectors.toList());

        return ResponseEntity.ok(results);
    }


    // ---------------------------------------------------------------
    // 2. Get visits for a single patient (existing)
    // ---------------------------------------------------------------
    @GetMapping("/patient/{uhid}")
    public ResponseEntity<List<Visit>> getVisitsByPatient(@PathVariable String uhid) {
        return patientRepository.findByUhid(uhid)
                .map(patient -> {
                    patient.getVisits().size(); // Force load lazy list
                    List<Visit> visits = new ArrayList<>(patient.getVisits());
                    visits.sort((v1, v2) -> v2.getVisitDateTime().compareTo(v1.getVisitDateTime()));
                    return ResponseEntity.ok(visits);
                })
                .orElse(ResponseEntity.notFound().build());
    }


    // ---------------------------------------------------------------
    // 3. MARK VISIT / ADMISSION (existing)
    // ---------------------------------------------------------------
    @PostMapping("/mark")
    public ResponseEntity<Map<String, Object>> markVisit(@RequestBody Map<String, Object> payload) {

        String uhid = (String) payload.get("uhid");
        Patient patient = patientRepository.findByUhid(uhid)
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        String visitType = (String) payload.get("visitType");
        String department = (String) payload.get("department");
        String doctor = (String) payload.get("doctor");
        String roomNumber = (String) payload.get("roomNumber");
        String block = (String) payload.get("block");
        String complaint = (String) payload.get("complaint");

        Visit visit = new Visit();
        visit.setPatient(patient);
        visit.setVisitType(visitType);
        visit.setDepartment(department);
        visit.setDoctor(doctor);
        visit.setRoomNumber(roomNumber);
        visit.setBlock(block);
        visit.setComplaint(complaint);
        visitRepository.save(visit);

        Map<String, Object> response = new HashMap<>();

        // --------------------------
        // ADMISSION LOGIC
        // --------------------------
        if ("Admission".equalsIgnoreCase(visitType)) {

            String wardName = (String) payload.get("ward");
            String bedNum = (String) payload.get("bedNumber");
            
            Object wardIdObj = payload.get("wardId");
            Object bedIdObj = payload.get("bedId");

            if (bedIdObj != null) {
                Long bedId = Long.valueOf(bedIdObj.toString());
                Bed bed = bedRepository.findById(bedId)
                        .orElseThrow(() -> new RuntimeException("Bed not found"));
                
                if (!bed.isAvailable()) {
                    throw new RuntimeException("Bed is already occupied");
                }
                
                bed.setAvailable(false);
                bedRepository.save(bed);
                
                visit.setBedId(bedId);
                visit.setWardId(bed.getWard().getId());
                visit.setWard(bed.getWard().getName());
                visit.setBedNumber(bed.getBedNumber());
                
                // Sync patient fields for consistency
                patient.setWard(bed.getWard().getName());
                patient.setBedNumber(bed.getBedNumber());
            } else {
                // Fallback for string-based allocation if ID not provided
                patient.setWard(wardName);
                patient.setBedNumber(bedNum);
                visit.setWard(wardName);
                visit.setBedNumber(bedNum);
            }

            String ipNumber = "IP-" + String.format("%05d", visit.getId());

            patient.setAdmissionStatus("ADMITTED");
            patient.setIpNo(ipNumber);
            patient.setAdmissionDate(LocalDateTime.now());
            patientRepository.save(patient);
            
            visitRepository.save(visit);

            response.put("status", "success");
            response.put("ipNo", ipNumber);
            return ResponseEntity.ok(response);
        }

        // --------------------------
        // OPD LOGIC
        // --------------------------
        String token = "OPD-" + String.format("%04d", visit.getId());
        response.put("token", token);
        response.put("status", "success");

        return ResponseEntity.ok(response);
    }



    @GetMapping("/raw-debug")
    public ResponseEntity<List<Visit>> getRawDebug() {
        return ResponseEntity.ok(visitRepository.findAll());
    }

    // =======================================================================
    // ⭐ 4. NEW — FETCH ALL VISITS FOR ARCHIVES SCREEN
    // =======================================================================
    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllVisits() {

        List<Visit> visits = visitRepository.findAll();
        List<Map<String, Object>> result = new ArrayList<>();

        for (Visit v : visits) {
            Map<String, Object> map = new HashMap<>();

            map.put("id", v.getId());
            map.put("visitType", v.getVisitType());
            map.put("department", v.getDepartment());
            map.put("doctor", v.getDoctor());
            map.put("roomNumber", v.getRoomNumber());
            map.put("block", v.getBlock());
            map.put("complaint", v.getComplaint());
            map.put("visitDateTime", v.getVisitDateTime().atZone(java.time.ZoneId.systemDefault()).toOffsetDateTime().toString());

            Patient p = v.getPatient();
            if (p != null) {
                Map<String, Object> pmap = new HashMap<>();
                pmap.put("id", p.getId());
                pmap.put("uhid", p.getUhid());
                pmap.put("fullName", p.getFullName());
                pmap.put("age", p.getAge());
                pmap.put("gender", p.getGender());
                pmap.put("phone", p.getPhone());
                pmap.put("admissionStatus", p.getAdmissionStatus());
                pmap.put("ward", p.getWard());
                pmap.put("bedNumber", p.getBedNumber());
                map.put("patient", pmap);
            }

            result.add(map);
        }

        result.sort((a, b) ->
                b.get("visitDateTime").toString()
                        .compareTo(a.get("visitDateTime").toString())
        );

        return ResponseEntity.ok(result);
    }
}
