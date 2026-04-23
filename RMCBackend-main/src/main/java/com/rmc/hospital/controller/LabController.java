package com.rmc.hospital.controller;

import com.rmc.hospital.entity.LabTest;
import com.rmc.hospital.repository.LabTestRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/lab")
@CrossOrigin(origins = "*")
public class LabController {

    private final LabTestRepository labTestRepository;

    public LabController(LabTestRepository labTestRepository) {
        this.labTestRepository = labTestRepository;
    }

    @GetMapping("/pending")
    public List<LabTest> getPendingTests() {
        return labTestRepository.findByStatusOrderByCreatedAtDesc("PENDING");
    }

    @GetMapping("/completed")
    public List<LabTest> getCompletedTests() {
        return labTestRepository.findByStatusOrderByCreatedAtDesc("COMPLETED");
    }

    @PostMapping("/submit-result")
    public ResponseEntity<?> submitResult(@RequestBody Map<String, Object> payload) {
        Long id = Long.valueOf(payload.get("id").toString());
        String result = (String) payload.get("result");

        return labTestRepository.findById(id)
                .map(test -> {
                    test.setResult(result);
                    test.setStatus("COMPLETED");
                    test.setCompletedAt(LocalDateTime.now());
                    labTestRepository.save(test);
                    return ResponseEntity.ok(Map.of("message", "Result submitted successfully"));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
