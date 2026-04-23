// src/main/java/com/yourcompany/hospital/controller/PatientSearchController.java

package com.rmc.hospital.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.Query;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/patients")
@CrossOrigin(origins = "*")
public class PatientSearchController {

    @PersistenceContext
    private EntityManager entityManager;

    @GetMapping("/search-realtime")
    public ResponseEntity<List<Map<String, Object>>> searchRealtime(@RequestParam("q") String q) {
        if (q == null || q.trim().length() < 2) {
            return ResponseEntity.ok(new ArrayList<>());
        }

        String searchTerm = "%" + q.trim().toLowerCase() + "%";
        String exactUhid = q.trim();

        // PERFECTLY MATCHES YOUR patients TABLE
        String sql = """
            SELECT 
                uhid,
                full_name AS fullName,
                COALESCE(phone, '') AS phone,
                COALESCE(age, 0) AS age,
                COALESCE(gender, '') AS gender,
                COALESCE(admission_status, '') AS admissionStatus
            FROM patients 
            WHERE LOWER(uhid) LIKE ? 
               OR LOWER(full_name) LIKE ?
            ORDER BY 
                CASE 
                    WHEN uhid ILIKE ? THEN 0
                    ELSE 1 
                END,
                full_name
            LIMIT 20
            """;

        Query query = entityManager.createNativeQuery(sql);
        query.setParameter(1, searchTerm);
        query.setParameter(2, searchTerm);
        query.setParameter(3, exactUhid);

        List<Map<String, Object>> result = new ArrayList<>();

        try {
            @SuppressWarnings("unchecked")
            List<Object[]> rows = query.getResultList();

            for (Object[] row : rows) {
                Map<String, Object> p = new HashMap<>();
                p.put("uhid", row[0]);
                p.put("fullName", row[1]);
                p.put("phone", row[2]);
                p.put("age", row[3]);
                p.put("gender", row[4]);
                p.put("admissionStatus", row[5]); // Will show "ADMITTED", "DISCHARGED", or empty
                result.add(p);
            }
        } catch (Exception e) {
            // Never crash - just return empty list
            e.printStackTrace();
        }

        return ResponseEntity.ok(result);
    }
}