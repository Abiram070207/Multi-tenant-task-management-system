package com.rmc.hospital.controller;

import com.rmc.hospital.dto.BillRequest;
import com.rmc.hospital.entity.Bill;
import com.rmc.hospital.entity.DoctorRecommendation;
import com.rmc.hospital.service.BillingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/billing")
@CrossOrigin(origins = "*")
public class BillingController {

    private final BillingService billingService;

    public BillingController(BillingService billingService) {
        this.billingService = billingService;
    }

    // Doctor: Add recommendations logic moved to DoctorController


    // Billing: Get recommendations
    @GetMapping("/recommendations/{uhid}")
    public ResponseEntity<List<Map<String, Object>>> getRecommendations(@PathVariable String uhid) {
        List<DoctorRecommendation> recs = billingService.getRecommendations(uhid);
        List<Map<String, Object>> response = recs.stream().map(r -> {
            Map<String, Object> map = new java.util.HashMap<>();
            map.put("id", r.getId());
            map.put("uhid", r.getUhid());
            map.put("testName", r.getTestName());
            map.put("doctorName", r.getDoctorName());
            map.put("price", r.getPrice());
            map.put("recommendedDate", r.getRecommendedDate().toString());
            map.put("isBilled", r.isBilled());
            return map;
        }).collect(java.util.stream.Collectors.toList());
        return ResponseEntity.ok(response);
    }

    // Billing: Create Bill
    @PostMapping("/create")
    public ResponseEntity<Bill> createBill(@RequestBody BillRequest request) {
        return ResponseEntity.ok(billingService.createBill(request));
    }

    // Lab: Get Bill (Verify Payment)
    @GetMapping("/{billingId}")
    public ResponseEntity<Bill> getBill(@PathVariable String billingId) {
        return ResponseEntity.ok(billingService.getBill(billingId));
    }
}
